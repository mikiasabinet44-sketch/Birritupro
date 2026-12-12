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
  const label = (p) => { const i = +p.slice(5) - 1; return `${isAm() ? short(i) : FULL[i]}, ${p.slice(0, 4)}`; };
  const valid = (v) => v === "all" || /^\d{4}-(0[1-9]|1[0-2])$/.test(v || "");
  const closers = [];
  document.addEventListener("click", (e) => { if (e.target.isConnected && !e.target.closest(".pick")) closers.forEach((c) => c()); });

  /** Draw year + month fields (and an optional All time button) into `host`.
   *  value: "YYYY-MM", "all" or null (nothing picked). onChange(period) is called with "YYYY-MM" or "all". */
  function mount(host, { value = null, onChange, allButton = true }) {
    let selected = valid(value) ? value : null;
    let viewYear = clampYear(+(selected && selected !== "all" ? selected : nowP()).slice(0, 4));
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
    const paint = () => {
      const has = selected && selected !== "all";
      yf.innerHTML = `<span>${has ? selected.slice(0, 4) : "Year"}</span>${ICON}`;
      mf.innerHTML = `<span>${has ? label(selected) : "Month"}</span>${ICON}`;
      if (allBtn) { allBtn.classList.toggle("active", selected === "all"); allBtn.setAttribute("aria-pressed", String(selected === "all")); }
      yp.innerHTML = YEARS.map((y) => `<button type="button" class="pick-item${has && selected.startsWith(String(y)) ? " active" : ""}" data-y="${y}" role="option">${y}</button>`).join("");
      const now = nowP();
      mp.innerHTML = `<div class="pick-year"><button type="button" class="pick-nav" data-nav="-1" aria-label="Previous year"${viewYear <= YEARS[0] ? " disabled" : ""}>‹</button><b>${viewYear}</b><button type="button" class="pick-nav" data-nav="1" aria-label="Next year"${viewYear >= YEARS[YEARS.length - 1] ? " disabled" : ""}>›</button></div>
        <div class="pick-months">${KEYS.map((_, i) => { const p = `${viewYear}-${String(i + 1).padStart(2, "0")}`; return `<button type="button" class="pick-m${p === selected ? " active" : ""}" data-m="${p}"${p > now ? " disabled" : ""}>${short(i)}</button>`; }).join("")}</div>
        <div class="pick-foot"><button type="button" class="pick-link" data-clear>Clear</button><button type="button" class="pick-link" data-today>This month</button></div>`;
    };
    const choose = (p) => { selected = p; if (p !== "all") viewYear = clampYear(+p.slice(0, 4)); close(); paint(); onChange && onChange(p); };
    const toggle = (pop, field) => { const open = pop.hidden; close(); if (open) { paint(); pop.hidden = false; field.setAttribute("aria-expanded", "true"); } };
    yf.addEventListener("click", () => toggle(yp, yf));
    mf.addEventListener("click", () => toggle(mp, mf));
    if (allBtn) allBtn.addEventListener("click", () => choose("all"));
    yp.addEventListener("click", (e) => {
      const b = e.target.closest("[data-y]"); if (!b) return;
      const mm = selected && selected !== "all" ? selected.slice(5) : nowP().slice(5);
      let p = `${b.dataset.y}-${mm}`;
      if (p > nowP()) p = nowP().startsWith(b.dataset.y) ? nowP() : `${b.dataset.y}-12`;
      choose(p);
    });
    mp.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-nav]");
      if (nav) { viewYear = clampYear(viewYear + +nav.dataset.nav); paint(); mp.hidden = false; return; }
      const b = e.target.closest("[data-m]"); if (b && !b.disabled) return choose(b.dataset.m);
      if (e.target.closest("[data-clear]")) return choose("all");
      if (e.target.closest("[data-today]")) return choose(nowP());
    });
    host.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    paint();
    return { set(v) { selected = valid(v) ? v : null; if (selected && selected !== "all") viewYear = clampYear(+selected.slice(0, 4)); paint(); } };
  }

  // ---- The page-wide period used by the list pages (kept on this device).
  const KEY = "birritu.period";
  let current = "all";
  try { const v = localStorage.getItem(KEY); if (valid(v)) current = v; } catch {}
  const get = () => current;
  const set = (v) => { current = valid(v) ? v : "all"; try { localStorage.setItem(KEY, current); } catch {} };
  /** Keep only rows whose `field` (a date or YYYY-MM text) falls in the chosen month. */
  const filter = (rows, field) => (current === "all" || !Array.isArray(rows) ? rows : rows.filter((r) => String(r[field] ?? "").slice(0, 7) === current));
  /** Show or hide the bar above the page; pages in `routes` get it. */
  function bar(routeId, routes, rerender) {
    const host = document.getElementById("period-host");
    if (!host) return;
    host.hidden = !routes.includes(routeId);
    if (host.hidden) return;
    mount(host, { value: current, onChange: (p) => { set(p); rerender(); } });
  }

  window.Period = { mount, get, set, filter, bar, label, valid };
})();
