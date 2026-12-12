// Shared year + month picker (2025 and 2026 for now). Used by Home, Analytics and the page bar on
// Money in & out, Sales & cash, Payment checks, Invoices, Staff pay and Taxes.
// Month names follow the language: Amharic month names when the app is in Amharic.
// Relies on helpers from app.js (navigate) only for the page bar.

(function () {
  const KEYS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const YEARS = [2025, 2026];
  const ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>`;
  const isAm = () => window.I18N && window.I18N.lang === "am";
  const short = (i) => (isAm() && window.AM_MONTHS && window.AM_MONTHS[KEYS[i]]) || KEYS[i];
  const nowP = () => new Date().toISOString().slice(0, 7);
  const clampYear = (y) => Math.min(Math.max(y, YEARS[0]), YEARS[YEARS.length - 1]);
  const DAYMON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dayText = (s) => `${+s.slice(8, 10)} ${DAYMON[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
  const label = (p) => {
    if (p === "all") return "All time";
    if (isRange(p)) { const [a, b] = p.split(".."); if (isAm()) { const e = ecOfDate(a); return `${EC_MONTHS[e.m - 1]}, ${e.y}`; } return `${dayText(a)} – ${dayText(b)}`; }
    const i = +p.slice(5) - 1; return `${isAm() ? short(i) : FULL[i]}, ${p.slice(0, 4)}`;
  };
  /** The current month in the calendar the app is showing. */
  const currentPeriod = () => { if (!isAm()) return nowP(); const e = todayEth(); return ecRange(e.y, e.m); };
  const valid = (v) => v === "all" || /^\d{4}-(0[1-9]|1[0-2])$/.test(v || "") || isRange(v);
  // ---- Ethiopian calendar (used when the app is in Amharic): 13 months, 12 of 30 days and Pagume of 5 or 6.
  const EC_MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"];
  const EC_BASE = 1723856;
  const gToJdn = (y, m, d) => { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; };
  const jdnToG = (j) => { const a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153); return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 }; };
  const jdnToEth = (j) => { const r = (j - EC_BASE) % 1461, n = (r % 365) + 365 * Math.floor(r / 1460); return { y: 4 * Math.floor((j - EC_BASE) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460), m: Math.floor(n / 30) + 1, d: (n % 30) + 1 }; };
  const ethToJdn = (y, m, d) => EC_BASE + 365 * y + Math.floor(y / 4) + 30 * (m - 1) + d - 1;
  const iso = (g) => `${g.y}-${String(g.m).padStart(2, "0")}-${String(g.d).padStart(2, "0")}`;
  const ecLen = (y, m) => (m < 13 ? 30 : y % 4 === 3 ? 6 : 5);
  const todayIso = () => new Date().toISOString().slice(0, 10);
  const todayEth = () => { const [y, m, d] = todayIso().split("-").map(Number); return jdnToEth(gToJdn(y, m, d)); };
  /** The exact Gregorian window of one Ethiopian month, as "YYYY-MM-DD..YYYY-MM-DD". */
  const ecRange = (y, m) => `${iso(jdnToG(ethToJdn(y, m, 1)))}..${iso(jdnToG(ethToJdn(y, m, ecLen(y, m))))}`;
  const ecOfDate = (s) => { const [y, m, d] = s.split("-").map(Number); return jdnToEth(gToJdn(y, m, d)); };
  const isRange = (v) => /^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(v || "");
  // Years shown: the ones that cover January 2025 up to today (2017 to 2019 in the Ethiopian calendar).
  const EC_FIRST = () => ecOfDate("2025-01-01").y, EC_LAST = () => todayEth().y;
  const closers = [];
  document.addEventListener("click", (e) => { if (e.target.isConnected && !e.target.closest(".pick")) closers.forEach((c) => c()); });

  /** Draw year + month fields (and an optional All time button) into `host`.
   *  value: a period ("YYYY-MM", "YYYY-MM-DD..YYYY-MM-DD" or "all") or null (nothing picked).
   *  The fields use the Ethiopian calendar when the app is in Amharic, the Gregorian one otherwise.
   *  onChange(period) is called with the picked period. */
  function mount(host, { value = null, onChange, allButton = true }) {
    const ec = isAm();
    let selected = valid(value) ? value : null;
    const yearsAll = ec ? Array.from({ length: EC_LAST() - EC_FIRST() + 1 }, (_, i) => EC_FIRST() + i) : YEARS;
    const clampY = (y) => Math.min(Math.max(y, yearsAll[0]), yearsAll[yearsAll.length - 1]);
    const yearOf = (p) => (ec ? (isRange(p) ? ecOfDate(p.slice(0, 10)).y : null) : isRange(p) ? null : +p.slice(0, 4));
    const hasPick = () => selected && selected !== "all" && yearOf(selected) !== null;
    let viewYear = clampY(hasPick() ? yearOf(selected) : ec ? todayEth().y : +nowP().slice(0, 4));
    host.classList.add("pick-row");
    host.innerHTML = `<div class="pick"><button type="button" class="pick-field pick-year-field" aria-haspopup="listbox" aria-expanded="false" aria-label="Year"></button><div class="pick-pop" hidden></div></div>
      <div class="pick"><button type="button" class="pick-field pick-month-field" aria-haspopup="dialog" aria-expanded="false" aria-label="Month"></button><div class="pick-pop pick-pop-month" hidden></div></div>
      ${allButton ? `<button type="button" class="tab-btn pick-all">All time</button>` : ""}`;
    const [yBox, mBox] = host.querySelectorAll(".pick");
    const yf = yBox.querySelector(".pick-field"), yp = yBox.querySelector(".pick-pop");
    const mf = mBox.querySelector(".pick-field"), mp = mBox.querySelector(".pick-pop");
    const allBtn = host.querySelector(".pick-all");
    const close = () => { yp.hidden = true; mp.hidden = true; yf.setAttribute("aria-expanded", "false"); mf.setAttribute("aria-expanded", "false"); };
    closers.push(() => { if (!host.isConnected) return; close(); });
    const monthCount = ec ? 13 : 12;
    // A month can be picked when it has started and does not end before January 2025.
    const monthRange = (m) => (ec ? ecRange(viewYear, m) : `${viewYear}-${String(m).padStart(2, "0")}`);
    const monthOk = (m) => {
      const from = ec ? ecRange(viewYear, m).slice(0, 10) : `${viewYear}-${String(m).padStart(2, "0")}-01`;
      const to = ec ? ecRange(viewYear, m).slice(12) : `${viewYear}-${String(m).padStart(2, "0")}-28`;
      return from <= todayIso() && to >= "2025-01-01";
    };
    const monthName = (m) => (ec ? EC_MONTHS[m - 1] : short(m - 1));
    const paint = () => {
      const has = hasPick();
      yf.innerHTML = `<span>${has ? yearOf(selected) : "Year"}</span>${ICON}`;
      mf.innerHTML = `<span>${selected && selected !== "all" ? label(selected) : "Month"}</span>${ICON}`;
      if (allBtn) { allBtn.classList.toggle("active", selected === "all"); allBtn.setAttribute("aria-pressed", String(selected === "all")); }
      yp.innerHTML = yearsAll.map((y) => `<button type="button" class="pick-item${has && yearOf(selected) === y ? " active" : ""}" data-y="${y}" role="option">${y}</button>`).join("");
      mp.innerHTML = `<div class="pick-year"><button type="button" class="pick-nav" data-nav="-1" aria-label="Previous year"${viewYear <= yearsAll[0] ? " disabled" : ""}>‹</button><b>${viewYear}</b><button type="button" class="pick-nav" data-nav="1" aria-label="Next year"${viewYear >= yearsAll[yearsAll.length - 1] ? " disabled" : ""}>›</button></div>
        <div class="pick-months">${Array.from({ length: monthCount }, (_, i) => { const m = i + 1, p = monthRange(m); return `<button type="button" class="pick-m${p === selected ? " active" : ""}" data-m="${p}"${monthOk(m) ? "" : " disabled"}>${monthName(m)}</button>`; }).join("")}</div>
        <div class="pick-foot"><button type="button" class="pick-link" data-clear>Clear</button><button type="button" class="pick-link" data-today>This month</button></div>`;
    };
    const choose = (p) => { selected = p; if (hasPick()) viewYear = clampY(yearOf(selected)); close(); paint(); onChange && onChange(p); };
    const toggle = (pop, field) => { const open = pop.hidden; close(); if (open) { paint(); pop.hidden = false; field.setAttribute("aria-expanded", "true"); } };
    yf.addEventListener("click", () => toggle(yp, yf));
    mf.addEventListener("click", () => toggle(mp, mf));
    if (allBtn) allBtn.addEventListener("click", () => choose("all"));
    yp.addEventListener("click", (e) => {
      const b = e.target.closest("[data-y]"); if (!b) return;
      const y = +b.dataset.y;
      // keep the same month number where it exists, otherwise the nearest month that has started
      let m = ec ? (hasPick() ? ecOfDate(selected.slice(0, 10)).m : todayEth().m) : (hasPick() ? +selected.slice(5, 7) : +nowP().slice(5, 7));
      viewYear = y;
      while (m > 1 && !monthOk(m)) m--;
      choose(monthRange(m));
    });
    mp.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-nav]");
      if (nav) { viewYear = clampY(viewYear + +nav.dataset.nav); paint(); mp.hidden = false; return; }
      const b = e.target.closest("[data-m]"); if (b && !b.disabled) return choose(b.dataset.m);
      if (e.target.closest("[data-clear]")) return choose("all");
      if (e.target.closest("[data-today]")) return choose(currentPeriod());
    });
    host.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    paint();
    return { set(v) { selected = valid(v) ? v : null; if (hasPick()) viewYear = clampY(yearOf(selected)); paint(); } };
  }

  // ---- The page-wide period used by the list pages (kept on this device).
  const KEY = "birritu.period";
  let current = "all";
  try { const v = localStorage.getItem(KEY); if (valid(v) && (v === "all" || isRange(v) === isAm())) current = v; } catch {}
  const get = () => current;
  const set = (v) => { current = valid(v) ? v : "all"; try { localStorage.setItem(KEY, current); } catch {} };
  /** Keep only rows whose `field` (a date or YYYY-MM text) falls in the chosen month. */
  const filter = (rows, field) => {
    if (current === "all" || !Array.isArray(rows)) return rows;
    let from, to;
    if (isRange(current)) [from, to] = current.split("..");
    else { from = `${current}-01`; to = `${current}-31`; }
    // "YYYY-MM" fields (pay runs, tax filings) are compared by the middle of that month.
    return rows.filter((r) => { const v = String(r[field] ?? ""); const d = v.length === 7 ? `${v}-15` : v.slice(0, 10); return d >= from && d <= to; });
  };
  /** Show or hide the bar above the page; pages in `routes` get it. */
  function bar(routeId, routes, rerender) {
    const host = document.getElementById("period-host");
    if (!host) return;
    host.hidden = !routes.includes(routeId);
    if (host.hidden) return;
    mount(host, { value: current, onChange: (p) => { set(p); rerender(); } });
  }

  window.Period = { mount, get, set, filter, bar, label, valid, currentPeriod };
})();
