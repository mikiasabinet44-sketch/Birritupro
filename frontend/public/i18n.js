// Language switch: English (default) and Amharic (አማርኛ).
//
// The app is written in English. When Amharic is chosen, this file translates what the person sees:
// text, placeholders, tooltips and screen-reader labels, including text that arrives later from the server
// (alerts, insights, Ask Birritu replies). Anything without a translation simply stays in English.
//
//   I18N.lang          "en" | "am"
//   I18N.t("Home")     translate one string (returns it unchanged in English)
//   I18N.set("am")     save the choice and reload so every screen is built in that language
//
// The Amharic words live in /i18n-am.js (exact strings in AM_DICT, sentences with changing parts in AM_PATTERNS).
(function () {
  "use strict";
  var KEY = "birritu.lang";
  var lang = "en";
  try {
    var fromUrl = new URLSearchParams(location.search).get("lang");
    if (fromUrl === "am" || fromUrl === "en") localStorage.setItem(KEY, fromUrl);
    lang = localStorage.getItem(KEY) === "am" ? "am" : "en";
  } catch (e) { /* storage blocked: stay in English */ }
  document.documentElement.lang = lang;

  var DICT = null, PATS = null, MONTHS = null, DAYS = null;

  function compile() {
    var src = window.AM_DICT || {};
    DICT = Object.create(null);
    Object.keys(src).forEach(function (k) { DICT[k] = src[k]; });
    PATS = (window.AM_PATTERNS || []).map(function (p) {
      var names = [];
      var re = p[0].split(/(\{\w+\})/).map(function (part) {
        var m = /^\{(\w+)\}$/.exec(part);
        if (m) { names.push(m[1]); return m[1] === "n" || m[1] === "k" ? "(\\d[\\d,.]*)" : "(.+?)"; }
        return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join("");
      return { re: new RegExp("^" + re + "$", "s"), names: names, out: p[1] };
    });
    MONTHS = window.AM_MONTHS || {};
    DAYS = window.AM_DAYS || {};
    var short = window.AM_MONTHS_SHORT || {};
    Object.keys(short).forEach(function (k) { if (DICT[k] === undefined) DICT[k] = short[k]; });
    Object.keys(DAYS).forEach(function (k) { if (DICT[k] === undefined) DICT[k] = DAYS[k]; });
  }

  // Translate one value that was captured inside a sentence (a name, a period, a provider...).
  function token(v) {
    var d = DICT[v.trim()];
    if (d !== undefined) return d;
    var w = tryWhole(v);
    if (w !== null) return w;
    if (v.indexOf(", ") > 0) {
      // a list ("ETB 5 via CBE, ETB 7 via BOA"): translate it only when every item is understood, so names that contain commas stay as written
      var parts = v.split(", "), out = [];
      for (var i = 0; i < parts.length; i++) { var x = DICT[parts[i].trim()]; if (x === undefined) x = tryWhole(parts[i]); if (x === null) return v; out.push(x); }
      return out.join("፣ ");
    }
    return v;
  }

  function tryWhole(s) {
    var d = DICT[s];
    if (d !== undefined) return d;
    for (var i = 0; i < PATS.length; i++) {
      var p = PATS[i], m = p.re.exec(s);
      if (!m) continue;
      var vals = {};
      p.names.forEach(function (n, j) { vals[n] = m[j + 1]; });
      return p.out.replace(/\{(\w+)\}/g, function (_, n) { return n in vals ? token(vals[n]) : ""; });
    }
    return null;
  }

  function dates(s) {
    // 11 Dec 2026 · December 2026 · Dec 11
    s = s.replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, function (_, d, m) { return d + " " + (MONTHS[m] || m); });
    s = s.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b(?= ?\d)/g, function (m) { return MONTHS[m] || m; });
    s = s.replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b(?= ?\d)/g, function (m) { return MONTHS[m] || m; });
    return s;
  }

  function splitSentences(core) {
    var parts = [], last = 0, re = /[.!?]\s+(?=[A-Z"“(·•])/g, m;
    while ((m = re.exec(core))) { parts.push(core.slice(last, m.index + 1)); last = m.index + m[0].length; }
    parts.push(core.slice(last));
    return parts;
  }
  function currency(s) { return s.replace(/(-?)ETB\s?(\d[\d,]*(?:\.\d+)?)/g, "$1$2 ብር"); }

  function sentenceFallback(core) {
    var parts = splitSentences(core);
    if (parts.length < 2) return null;
    var changed = false;
    var out = parts.map(function (p) { var t = tryWhole(p); if (t !== null) { changed = true; return t; } return p; });
    return changed ? out.join(" ") : null;
  }

  function translate(s) {
    if (lang !== "am" || !s) return s;
    if (!DICT) compile();
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    var core = m[2];
    if (!core || !/[A-Za-z]/.test(core)) return s;
    var out = tryWhole(core);
    if (out === null && core.indexOf("\n") >= 0) {
      var lines = core.split("\n"), ch = false;
      var tl = lines.map(function (l) { var t = tryWhole(l.trim()); if (t !== null) { ch = true; return t; } return l; });
      if (ch) out = tl.join("\n");
    }
    if (out === null) out = sentenceFallback(core);
    var base = out === null ? core : out;
    var fin = currency(dates(base));
    if (out === null && fin === core) return s;
    return m[1] + fin + m[3];
  }

  // ---- the page: translate what is there now and whatever is added or changed later
  var SKIP = "script,style,code,pre,textarea,input,[data-i18n-skip],.msg-user,.qr-code";
  var ATTRS = ["placeholder", "title", "aria-label", "alt"];

  function doText(n) {
    var v = n.nodeValue;
    if (n.__am === v) return;
    var p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    var t = translate(v);
    if (t !== v) { n.__am = t; n.nodeValue = t; }
  }
  function doAttrs(el) {
    if (!el.getAttribute || el.closest(".msg-user")) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (!v) continue;
      var store = el.__amAttr || (el.__amAttr = {});
      if (store[a] === v) continue;
      var t = translate(v);
      if (t !== v) { store[a] = t; el.setAttribute(a, t); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    if (root.matches && root.matches("script,style")) return;
    doAttrs(root);
    root.querySelectorAll("[placeholder],[title],[aria-label],[alt]").forEach(doAttrs);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) doText(n);
  }

  var queued = new Set(), scheduled = false;
  function flush() {
    scheduled = false;
    var items = Array.from(queued); queued.clear();
    items.forEach(function (n) { if (n.isConnected) walk(n); });
    if (document.title) { var t = translate(document.title); if (t !== document.title) document.title = t; }
  }
  function queue(n) { queued.add(n); if (!scheduled) { scheduled = true; Promise.resolve().then(flush); } }

  function start() {
    if (lang !== "am") return;
    compile();
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === "childList") m.addedNodes.forEach(queue);
        else if (m.type === "characterData") queue(m.target);
        else if (m.type === "attributes") queue(m.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    queue(document.body);
  }

  // ---- the picker (any <select data-lang-select>, or #lang-select in the top bar)
  function bindPickers() {
    document.querySelectorAll("select[data-lang-select]").forEach(function (sel) {
      sel.value = lang;
      sel.addEventListener("change", function () { set(sel.value); });
    });
  }
  function set(l) {
    try { localStorage.setItem(KEY, l === "am" ? "am" : "en"); } catch (e) { /* ignore */ }
    location.reload();
  }

  window.I18N = { get lang() { return lang; }, t: translate, set: set };
  window.t = translate;

  function ready() { bindPickers(); start(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
