// Vanilla JS single-page app — no build step, no framework. Talks to the
// backend JSON API under /api/*.

const API = "/api";

// Selected branch ("all" or a branch id). Sent on every request as X-Branch-Id so the
// backend scopes lists/dashboards and attaches new records to that branch.
// localStorage can be unavailable (private mode), so every access is guarded.
let currentBranch = "all";
try { currentBranch = localStorage.getItem("branch") || "all"; } catch { /* in-memory only */ }

async function loadBranches() {
  const branches = (await api("/branches")).filter((b) => b.active);
  if (currentBranch !== "all" && !branches.some((b) => b.id === currentBranch)) currentBranch = "all";
  const sel = document.getElementById("branch-select");
  sel.innerHTML = `<option value="all">All branches</option>` + branches.map((b) => `<option value="${esc(b.id)}">${esc(b.code)} · ${esc(b.name)}</option>`).join("");
  sel.value = currentBranch;
  sel.onchange = () => {
    currentBranch = sel.value;
    try { localStorage.setItem("branch", currentBranch); } catch { /* ignore */ }
    navigate(location.hash.slice(1) || "dashboard");
  };
}

async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    method: opts.method ?? "GET",
    headers: { "Content-Type": "application/json", "X-Branch-Id": currentBranch, ...(opts.headers ?? {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data;
}

function toast(msg, isError = false) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = "toast" + (isError ? " error" : "");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 3200);
}

function money(n) {
  const v = Number(n ?? 0);
  return (v < 0 ? "-" : "") + "ETB " + Math.abs(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function pill(text, kind) {
  return `<span class="pill pill-${kind}">${esc(text)}</span>`;
}

/**
 * Minimal CSV parser (handles quoted fields, escaped "" quotes, and commas
 * inside quotes — enough for a file exported from Excel/Google Sheets).
 * Returns an array of objects keyed by the header row.
 */
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  const pushField = () => { row.push(field); field = ""; };
  const pushRow = () => { pushField(); rows.push(row); row = []; };

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { inQuotes = false; }
      else { field += c; }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      pushField();
    } else if (c === "\n") {
      pushRow();
    } else if (c === "\r") {
      // skip; \n handles the line break
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) pushRow();

  const nonEmpty = rows.filter((r) => r.some((v) => v.trim() !== ""));
  if (nonEmpty.length < 2) return [];
  const header = nonEmpty[0].map((h) => h.trim());
  return nonEmpty.slice(1).map((r) => {
    const obj = {};
    header.forEach((h, idx) => { obj[h] = (r[idx] ?? "").trim(); });
    return obj;
  });
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const STATUS_PILL = {
  open: "warn", partially_paid: "warn", paid: "ok", overdue: "danger", cancelled: "muted",
  pending: "muted", verified: "ok", duplicate: "muted", unparsed: "danger", rejected: "muted",
  due: "warn", filed: "muted", confirmed: "ok", suggested: "warn", manual: "muted",
  draft: "warn", finalized: "ok",
};

// ---------------------------------------------------------------- Routing

const ROUTES = [
  { id: "dashboard", label: "Home", render: renderDashboard },
  { id: "analytics", label: "Analytics", render: renderAnalytics },
  { id: "transactions", label: "Money in & out", render: renderTransactions },
  { id: "sales", label: "Sales & cash", render: renderSales },
  { id: "payments", label: "Payment checks", render: renderPayments },
  { id: "invoices", label: "Invoices", render: renderInvoices },
  { id: "payroll", label: "Staff pay", render: renderPayroll },
  { id: "tax", label: "Taxes", render: renderTax },
  { id: "inventory", label: "Stock", render: renderInventory },
  { id: "einvoices", label: "e-Invoices", render: renderEInvoices },
  { id: "ai", label: "Ask your books", render: renderAI },
  { id: "branches", label: "Branches & settings", render: renderBranches },
];

// Simple 20px outline icons (stroke = currentColor), one per route.
const NAV_ICONS = {
  sales: '<path d="M4 5h16v11H4zM2 19h20M9 10.5h6M12 8v5"/>',
  analytics: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  dashboard: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  transactions: '<path d="M7 4v14m0 0l-3-3m3 3l3-3M17 20V6m0 0l-3 3m3-3l3 3"/>',
  payments: '<path d="M12 3l8 3v6c0 4.5-3.2 7.6-8 9-4.8-1.4-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  invoices: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',
  payroll: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-3v3M16 14h2"/>',
  tax: '<path d="M5 19L19 5"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
  inventory: '<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',
  einvoices: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 19h2"/>',
  ai: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  branches: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4"/>',
};

function renderNav(active) {
  const nav = document.getElementById("nav");
  nav.innerHTML = ROUTES.map(
    (r) => `<button class="nav-item${r.id === active ? " active" : ""}" data-route="${r.id}"${r.id === active ? ' aria-current="page"' : ""}>` +
      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICONS[r.id] ?? ""}</svg>` +
      `<span>${esc(r.label)}</span></button>`
  ).join("");
  nav.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.dataset.route));
  });
  if (typeof notifNavBadges === "function") notifNavBadges();
}

async function navigate(routeId) {
  const route = ROUTES.find((r) => r.id === routeId) ?? ROUTES[0];
  location.hash = route.id;
  renderNav(route.id);
  document.getElementById("page-title").textContent = route.label;
  document.getElementById("page-actions").innerHTML = "";
  const view = document.getElementById("view");
  view.innerHTML = `<div class="empty">Loading…</div>`;
  try {
    Period.bar(route.id, ["transactions", "sales", "payments", "invoices", "payroll", "tax"], () => navigate(route.id));
    await route.render(view);
  } catch (err) {
    view.innerHTML = `<div class="empty">Couldn't load this page: ${esc(err.message)}</div>`;
  }
}

window.addEventListener("hashchange", () => navigate(location.hash.slice(1)));
loadBranches()
  .catch(() => {})
  .finally(() => navigate(location.hash.slice(1) || "dashboard"));

// --------------------------------------------------------------- Dashboard

async function renderDashboard(view) {
  const s = await api("/dashboard/summary");
  const [txns, sms, invoices] = await Promise.all([
    api("/transactions"), api("/sms"), api("/invoices"),
  ]);
  // The money-source and briefing panels are extras: if they fail, the rest of Home still loads.
  const [src, brief] = await Promise.all([
    api(`/home/sources?period=${Period.currentPeriod()}`).catch(() => null),
    api("/home/briefing").catch(() => null),
  ]);

  view.innerHTML = `
    ${src ? sourcesPanelHtml(src) : ""}
    ${brief ? todayPanelHtml(brief) : ""}
    <div class="two-col">
      <div class="panel">
        <div class="panel-head"><h3>Recent ledger activity</h3></div>
        ${table(
          ["Date", "Description", "Category", "Amount"],
          txns.slice(0, 8).map((t) => [
            t.date,
            esc(t.description),
            pill(t.category ?? "—", STATUS_PILL[t.category_status] ?? "muted"),
            `<span class="num">${money(t.amount)}</span>`,
          ])
        )}
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Recent SMS payment events</h3></div>
        ${table(
          ["Provider", "Amount", "From", "Status"],
          sms.slice(0, 8).map((p) => [
            p.provider,
            p.amount ? money(p.amount) : "—",
            esc(p.counterparty_name ?? "—"),
            pill(p.verification_status, STATUS_PILL[p.verification_status] ?? "muted"),
          ])
        )}
      </div>
    </div>
  `;
  if (src) bindSources(view);
  bindHomeCopilot(view);
}

function card(label, value, sub) {
  return `<div class="card"><div class="label">${esc(label)}</div><div class="value">${value}</div><div class="sub">${esc(sub)}</div></div>`;
}

function table(headers, rows, emptyMsg = "Nothing here yet.") {
  if (!rows.length) return `<div class="empty">${esc(emptyMsg)}</div>`;
  return `<table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

// ----------------------------------------------------------- Transactions

async function renderTransactions(view) {
  document.getElementById("page-actions").innerHTML = `<button class="btn btn-primary" id="add-txn">+ Add transaction</button>`;

  const prov = window.TXN_PROVIDER || "";
  { const ph = document.getElementById("period-host"); if (ph) ph.hidden = !!prov; } // the month filter applies to the all-transactions list only
  const txns = prov ? [] : Period.filter(await api("/transactions"), "date");
  const tabsHtml = `<div class="pocket-tabs" role="tablist">${[["", "All transactions"], ["CBE", "Commercial Bank"], ["TELEBIRR", "Telebirr"], ["BOA", "Bank of Abyssinia"], ["NIB", "NIB Bank"], ["BERHAN", "Berhan Bank"]]
    .map(([k, l]) => `<button type="button" role="tab" aria-selected="${prov === k}" class="pocket-tab${prov === k ? " on" : ""}${k ? " pt-" + k.toLowerCase() : ""}" data-prov="${k}">${k ? `<img class="pt-logo" src="/logos/${k.toLowerCase()}.png" alt="" onerror="this.remove()">` : ""}${l}</button>`).join("")}</div>`;
  const bindTabs = () => view.querySelectorAll("[data-prov]").forEach((b) => (b.onclick = () => { window.TXN_PROVIDER = b.dataset.prov; renderTransactions(view); }));
  if (prov) {
    document.getElementById("page-actions").innerHTML = `<button class="btn" id="pocket-refresh">Refresh</button>`;
    const d = await api(`/home/provider?provider=${prov}`);
    const fmt = (n) => money(n).replace(/^ETB\s*/, "");
    const day = (iso) => new Date(iso.replace(" ", "T") + (iso.includes("Z") ? "" : "Z")).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const tm = (iso) => new Date(iso.replace(" ", "T") + (iso.includes("Z") ? "" : "Z")).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    view.innerHTML = `${tabsHtml}
      <div class="pocket-hero pk-${prov.toLowerCase()}"><div class="pk-logo"><img src="/logos/${prov.toLowerCase()}.png" alt="" onerror="this.remove()"><span>${esc(d.label.slice(0, 3))}</span></div>
        <div class="pk-name">${esc(d.fullName)}</div>
        <div class="pk-acct">Account ${esc(d.account)}</div>
        <div class="pk-big">${d.balance === null ? "—" : fmt(d.balance)}<small>${d.balance === null ? "" : "ETB"}</small></div>
        <div class="pk-sub">${d.balance === null ? "Balance appears once a message with a balance arrives" : "Last known balance"} · ${d.count} transaction${d.count === 1 ? "" : "s"}${d.lastAt ? " · last " + esc(day(d.lastAt)) + " " + esc(tm(d.lastAt)) : ""} · ${esc(d.scope)}</div></div>
      <div class="pocket-stats"><div><span>In this month</span><b class="pk-in">${fmt(d.inMonth)}</b></div><div><span>Out this month</span><b class="pk-out">${fmt(d.outMonth)}</b></div><div><span>In, all time</span><b>${fmt(d.inAll)}</b></div><div><span>Out, all time</span><b>${fmt(d.outAll)}</b></div></div>
      <div class="pocket-filter" role="group" aria-label="Filter">${["All", "In", "Out"].map((f, i) => `<button type="button" class="pf${i === 0 ? " on" : ""}" data-f="${f}">${f}</button>`).join("")}</div>
      <div id="pocket-list"></div>`;
    const draw = (f) => {
      const items = d.items.filter((t) => f === "All" || (f === "In" ? t.amount >= 0 : t.amount < 0));
      const el = document.getElementById("pocket-list");
      if (!items.length) { el.innerHTML = `<div class="panel"><div class="empty">No ${f === "All" ? "" : f.toLowerCase() + " "}transactions on this account yet.</div></div>`; return; }
      let last = "";
      el.innerHTML = items.map((t) => {
        const h = day(t.at) === last ? "" : `<div class="pk-day">${esc(last = day(t.at))}</div>`;
        return `${h}<div class="pk-row"><span class="pk-badge pk-${prov.toLowerCase()}"><img src="/logos/${prov.toLowerCase()}.png" alt="" onerror="this.remove()"><i>${esc(d.label.slice(0, 3))}</i></span>
          <div class="pk-mid"><b>${esc(t.name)}</b><div class="muted small">${t.amount >= 0 ? "Received" : "Paid out"} · ${esc(tm(t.at))}${t.reference ? " · ref " + esc(t.reference) : ""}${t.status === "pending" ? " · needs review" : ""}${t.invoice ? " · matched to invoice" : ""}</div></div>
          <div class="pk-amt ${t.amount >= 0 ? "pk-in" : "pk-out"}">${t.amount >= 0 ? "+" : "−"}${fmt(Math.abs(t.amount))}</div></div>`;
      }).join("");
    };
    draw("All");
    view.querySelectorAll(".pf").forEach((b) => (b.onclick = () => { view.querySelectorAll(".pf").forEach((x) => x.classList.toggle("on", x === b)); draw(b.dataset.f); }));
    document.getElementById("pocket-refresh").onclick = () => renderTransactions(view);
    bindTabs();
    return;
  }

  view.innerHTML = `${tabsHtml}
    <div class="panel" id="add-txn-panel" style="display:none">
      <div class="panel-head"><h3>New transaction</h3></div>
      <div class="panel-body">
        <form id="txn-form">
          <div class="form-grid">
            <div><label>Date</label><input type="date" name="date" value="${new Date().toISOString().slice(0,10)}" required /></div>
            <div><label>Amount (ETB, +income / -expense)</label><input type="number" step="0.01" name="amount" required /></div>
            <div style="grid-column:1/-1"><label>Description</label><input type="text" name="description" placeholder="e.g. Paid electricity bill" required /></div>
            <div style="grid-column:1/-1"><label class="flex" style="gap:6px"><input type="checkbox" name="vatIncluded" style="width:auto" />
              This expense includes 15% VAT that I can claim (I hold a valid VAT invoice from a VAT-registered supplier)</label>
              <div class="muted small">Only for expenses (negative amounts). Claimed VAT is deducted from the VAT you owe on sales.</div></div>
          </div>
          <button class="btn btn-primary" type="submit">Save — AI will suggest a category</button>
        </form>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Ledger</h3><span class="small muted">AI-categorized; confirm suggestions below</span></div>
      <div id="txn-table"></div>
    </div>
  `;

  bindTabs();
  document.getElementById("add-txn").onclick = () => {
    const p = document.getElementById("add-txn-panel");
    p.style.display = p.style.display === "none" ? "block" : "none";
  };

  document.getElementById("txn-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api("/transactions", { method: "POST", body: {
        date: fd.get("date"), amount: Number(fd.get("amount")), description: fd.get("description"),
        vatIncluded: fd.get("vatIncluded") ? true : undefined,
      }});
      toast("Transaction added");
      renderTransactions(view);
    } catch (err) { toast(err.message, true); }
  });

  renderTxnTable(txns);

  function renderTxnTable(rows) {
    const el = document.getElementById("txn-table");
    if (!rows.length) { el.innerHTML = `<div class="empty">No transactions yet.</div>`; return; }
    el.innerHTML = `<table><thead><tr><th>Date</th><th>Description</th><th>Source</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows.map((t) => `
        <tr>
          <td>${esc(t.date)}</td>
          <td class="wrap">${esc(t.description)}</td>
          <td>${pill(t.source, "muted")}</td>
          <td>${pill(t.category ?? "Uncategorized", STATUS_PILL[t.category_status] ?? "muted")}
            ${t.category_status === "suggested" ? `<span class="small muted"> (${Math.round((t.category_confidence ?? 0) * 100)}% confident)</span>` : ""}
          </td>
          <td class="num">${money(t.amount)}</td>
          <td>${t.category_status === "suggested" ? `<button class="btn btn-sm confirm-btn" data-id="${t.id}" data-cat="${esc(t.category)}">Confirm</button>` : ""}</td>
        </tr>`).join("")}
      </tbody></table>`;
    el.querySelectorAll(".confirm-btn").forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/transactions/${btn.dataset.id}/category`, { method: "PATCH", body: { category: btn.dataset.cat } });
          toast("Category confirmed");
          renderTransactions(view);
        } catch (err) { toast(err.message, true); }
      };
    });
  }
}

// --------------------------------------------------------------- Payments

async function renderPayments(view) {
  document.getElementById("page-actions").innerHTML = `<button class="btn btn-primary" id="simulate-sms">+ Simulate incoming SMS</button>`;

  const [events0, invoices] = await Promise.all([api("/sms"), api("/invoices")]);
  const events = Period.filter(events0, "received_at");
  const openInvoices = invoices.filter((i) => i.status !== "paid" && i.status !== "cancelled");

  view.innerHTML = `
    <div class="panel" id="sms-panel" style="display:none">
      <div class="panel-head"><h3>Ingest an SMS payment notification</h3></div>
      <div class="panel-body">
        <p class="small muted mt-0">
          In production, point your Android SMS-forwarding app's webhook at
          <code>POST /api/sms/ingest</code> with <code>{"rawText": "..."}</code> for every
          incoming text from CBE / Telebirr / BOA. This form simulates that call for testing.
        </p>
        <form id="sms-form">
          <div class="form-grid">
            <div><label>Provider (optional — auto-detected if omitted)</label>
              <select name="provider"><option value="">Auto-detect</option><option>CBE</option><option>TELEBIRR</option><option>BOA</option><option>NIB</option><option>BERHAN</option></select>
            </div>
          </div>
          <label>Raw SMS text</label>
          <textarea name="rawText" required placeholder="Dear Customer, your Account 1*****1234 has been Credited with ETB 1,500.00 from ABEBE KEBEDE on 23/10/2026. Your Current Balance is ETB 25,430.55. Ref No: FT24296ABCDE"></textarea>
          <div style="margin-top:12px"><button class="btn btn-primary" type="submit">Ingest &amp; verify</button></div>
        </form>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Payment events</h3><span class="small muted">Parsed, verified, and auto-matched to invoices</span></div>
      <div id="sms-table"></div>
    </div>
  `;

  document.getElementById("simulate-sms").onclick = () => {
    const p = document.getElementById("sms-panel");
    p.style.display = p.style.display === "none" ? "block" : "none";
  };

  document.getElementById("sms-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const result = await api("/sms/ingest", { method: "POST", body: {
        rawText: fd.get("rawText"), provider: fd.get("provider") || undefined,
      }});
      toast(result.verificationStatus === "verified" ? "Payment verified & posted" : "SMS could not be fully parsed — review it below");
      renderPayments(view);
    } catch (err) { toast(err.message, true); }
  });

  renderSmsTable(events);

  function renderSmsTable(rows) {
    const el = document.getElementById("sms-table");
    if (!rows.length) { el.innerHTML = `<div class="empty">No SMS payment events yet.</div>`; return; }
    el.innerHTML = `<table><thead><tr><th>Received</th><th>Provider</th><th>Amount</th><th>From</th><th>Ref</th><th>Status</th><th>Match</th><th></th></tr></thead>
      <tbody>${rows.map((p) => `
        <tr>
          <td>${esc((p.received_at ?? "").slice(0,16))}</td>
          <td>${pill(p.provider, "muted")}</td>
          <td class="num">${p.amount ? money(p.amount) : "—"}</td>
          <td>${esc(p.counterparty_name ?? "—")}</td>
          <td class="small muted">${esc(p.reference ?? "—")}</td>
          <td>${pill(p.verification_status, STATUS_PILL[p.verification_status] ?? "muted")}</td>
          <td>${p.matched_invoice_id ? pill("matched", "ok") : (p.verification_status === "verified" ? applySelect(p.id, openInvoices) : "—")}</td>
          <td>${p.verification_status === "pending" || p.verification_status === "unparsed" ? `<button class="btn btn-sm btn-danger reject-btn" data-id="${p.id}">Reject</button>` : ""}</td>
        </tr>`).join("")}
      </tbody></table>`;

    el.querySelectorAll(".reject-btn").forEach((btn) => {
      btn.onclick = async () => {
        await api(`/sms/${btn.dataset.id}/reject`, { method: "PATCH" });
        toast("Marked rejected");
        renderPayments(view);
      };
    });
    el.querySelectorAll(".apply-select").forEach((sel) => {
      sel.onchange = async () => {
        if (!sel.value) return;
        try {
          await api(`/sms/${sel.dataset.id}/apply-to-invoice`, { method: "POST", body: { invoiceId: sel.value } });
          toast("Applied to invoice");
          renderPayments(view);
        } catch (err) { toast(err.message, true); }
      };
    });
  }

  function applySelect(paymentId, invoices) {
    if (!invoices.length) return `<span class="small muted">no open invoices</span>`;
    return `<select class="apply-select small" data-id="${paymentId}">
      <option value="">Apply to invoice…</option>
      ${invoices.map((i) => `<option value="${i.id}">${esc(i.invoice_number)} (${money(i.total_amount - i.amount_paid)} due)</option>`).join("")}
    </select>`;
  }
}

// -------------------------------------------------------------- Invoices

async function renderInvoices(view) {
  document.getElementById("page-actions").innerHTML = `<button class="btn btn-primary" id="add-invoice">+ New invoice</button>`;

  const [invoices0, customers, products] = await Promise.all([api("/invoices"), api("/customers"), api("/inventory/products")]);
  const invoices = Period.filter(invoices0, "issue_date");
  const branchNote = currentBranch === "all" ? "Head office (no branch selected)" : "the selected branch";

  view.innerHTML = `
    <div class="panel" id="invoice-panel" style="display:none">
      <div class="panel-head"><h3>New invoice</h3></div>
      <div class="panel-body two-col">
        <form id="invoice-form">
          <div class="form-grid">
            <div><label>Invoice # (blank = auto)</label><input name="invoiceNumber" placeholder="auto" /></div>
            <div><label>Customer</label>
              <select name="customerId">
                <option value="">— none —</option>
                ${customers.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}
              </select>
            </div>
            <div><label>Issue date</label><input type="date" name="issueDate" value="${new Date().toISOString().slice(0,10)}" required /></div>
            <div><label>Due date</label><input type="date" name="dueDate" /></div>
            <div><label>Type</label><select name="mode" id="inv-mode"><option value="items">Products (deducts stock)</option><option value="simple">Simple amount</option></select></div>
            <div><label>Include VAT?</label><select name="includeVat"><option value="true">Yes (per-product rate)</option><option value="false">No</option></select></div>
          </div>
          <div id="inv-simple" style="display:none" class="form-grid"><div><label>Amount (excl. VAT)</label><input type="number" step="0.01" name="amount" /></div></div>
          <div id="inv-items">
            <div id="inv-lines"></div>
            <button type="button" class="btn btn-sm" id="add-line">+ Add line</button>
          </div>
          <div class="muted small" style="margin:8px 0">Booked to ${esc(branchNote)}. Stock is taken from that branch.</div>
          <button class="btn btn-primary" type="submit">Create invoice</button>
        </form>
        <div>
          <h3 class="small" style="margin-bottom:8px">Quick-add customer</h3>
          <form id="customer-form">
            <div class="form-grid">
              <div><label>Name</label><input name="name" required /></div>
              <div><label>Phone (for SMS matching)</label><input name="phone" placeholder="0911223344" /></div>
              <div><label>TIN (for e-invoices)</label><input name="tin" placeholder="10 digits" /></div>
            </div>
            <button class="btn btn-sm" type="submit">Add customer</button>
          </form>
        </div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Invoices</h3></div>
      <div id="invoice-table"></div>
    </div>
  `;

  const addLine = () => {
    const row = document.createElement("div");
    row.className = "flex line-row";
    row.style.marginBottom = "6px";
    row.innerHTML = `
      <select class="l-prod" style="flex:2"><option value="">— product —</option>${products.map((p) => `<option value="${p.id}" data-price="${p.sell_price}">${esc(p.sku)} · ${esc(p.name)} (${Number(p.on_hand)} in stock)</option>`).join("")}</select>
      <input class="l-qty" type="number" step="0.01" min="0" placeholder="Qty" style="width:90px" />
      <input class="l-price" type="number" step="0.01" min="0" placeholder="Unit price" style="width:120px" />
      <button type="button" class="btn btn-sm btn-danger l-del">✕</button>`;
    row.querySelector(".l-prod").onchange = (e) => {
      const price = e.target.selectedOptions[0]?.dataset.price;
      if (price) row.querySelector(".l-price").value = price;
    };
    row.querySelector(".l-del").onclick = () => row.remove();
    document.getElementById("inv-lines").appendChild(row);
  };
  addLine();
  document.getElementById("add-line").onclick = addLine;

  const modeSel = document.getElementById("inv-mode");
  modeSel.onchange = () => {
    document.getElementById("inv-items").style.display = modeSel.value === "items" ? "block" : "none";
    document.getElementById("inv-simple").style.display = modeSel.value === "simple" ? "grid" : "none";
  };

  document.getElementById("add-invoice").onclick = () => {
    const p = document.getElementById("invoice-panel");
    p.style.display = p.style.display === "none" ? "block" : "none";
  };

  document.getElementById("invoice-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      invoiceNumber: fd.get("invoiceNumber") || undefined,
      customerId: fd.get("customerId") || undefined,
      issueDate: fd.get("issueDate"),
      dueDate: fd.get("dueDate") || undefined,
      includeVat: fd.get("includeVat") === "true",
    };
    if (fd.get("mode") === "items") {
      body.lines = [...document.querySelectorAll(".line-row")]
        .map((r) => ({ productId: r.querySelector(".l-prod").value, qty: Number(r.querySelector(".l-qty").value), unitPrice: r.querySelector(".l-price").value === "" ? undefined : Number(r.querySelector(".l-price").value) }))
        .filter((l) => l.productId || l.qty);
      if (!body.lines.length) return toast("Add at least one product line", true);
      if (body.lines.some((l) => !l.productId)) return toast("Choose a product on every line", true);
    } else {
      body.amount = Number(fd.get("amount"));
    }
    try {
      const r = await api("/invoices", { method: "POST", body });
      toast(`Invoice ${r.invoiceNumber} created`);
      renderInvoices(view);
    } catch (err) { toast(err.message, true); }
  });

  document.getElementById("customer-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api("/customers", { method: "POST", body: { name: fd.get("name"), phone: fd.get("phone") || undefined, tin: fd.get("tin") || undefined } });
      toast("Customer added");
      renderInvoices(view);
    } catch (err) { toast(err.message, true); }
  });

  const el = document.getElementById("invoice-table");
  if (!invoices.length) { el.innerHTML = `<div class="empty">No invoices yet.</div>`; return; }
  el.innerHTML = `<table><thead><tr><th>Invoice</th><th>Branch</th><th>Customer</th><th>Issued</th><th class="num">Total</th><th class="num">Paid</th><th>Status</th><th>e-Invoice</th><th></th></tr></thead>
    <tbody>${invoices.map((i) => `
      <tr>
        <td>${esc(i.invoice_number)}</td>
        <td>${esc(i.branch_code ?? "")}</td>
        <td>${esc(i.customer_name ?? "—")}</td>
        <td>${esc(i.issue_date)}</td>
        <td class="num">${money(i.total_amount)}</td>
        <td class="num">${money(i.amount_paid)}</td>
        <td>${pill(i.status.replace("_", " "), STATUS_PILL[i.status] ?? "muted")}</td>
        <td>${i.einvoice_status ? pill(i.einvoice_status, EI_PILL[i.einvoice_status] ?? "muted") : (i.status === "cancelled" ? "—" : `<button class="btn btn-sm" data-issue="${i.id}">Issue e-invoice</button>`)}</td>
        <td>${i.status !== "cancelled" && i.status !== "paid" && !i.einvoice_status ? `<button class="btn btn-sm btn-danger" data-cancel="${i.id}">Cancel</button>` : ""}</td>
      </tr>`).join("")}
    </tbody></table>`;

  el.querySelectorAll("[data-issue]").forEach((b) => (b.onclick = async () => {
    try { const r = await api(`/einvoices/from-invoice/${b.dataset.issue}`, { method: "POST" }); toast(`Issued ${r.docNumber} — register it under e-Invoicing`); renderInvoices(view); }
    catch (err) { toast(err.message, true); }
  }));
  el.querySelectorAll("[data-cancel]").forEach((b) => (b.onclick = async () => {
    if (!confirm("Cancel this invoice? Any stock it took is returned.")) return;
    try { await api(`/invoices/${b.dataset.cancel}/cancel`, { method: "POST" }); toast("Invoice cancelled"); renderInvoices(view); }
    catch (err) { toast(err.message, true); }
  }));
}

// --------------------------------------------------------------- Payroll

async function renderPayroll(view, initialTab = "employees") {
  document.getElementById("page-actions").innerHTML = `
    <button class="btn" id="dl-emp-template">Download CSV template</button>
    <button class="btn" id="import-emp">Import CSV</button>
    <input type="file" id="emp-csv-input" accept=".csv" style="display:none" />
    <button class="btn btn-primary" id="add-emp">+ Add employee</button>
  `;

  const [employees, runs0] = await Promise.all([api("/payroll/employees"), api("/payroll/runs")]);
  const runs = Period.filter(runs0, "period");

  view.innerHTML = `
    <div class="tabs">
      <button class="tab-btn${initialTab === "employees" ? " active" : ""}" data-tab="employees">Employees</button>
      <button class="tab-btn${initialTab === "runs" ? " active" : ""}" data-tab="runs">Payroll runs</button>
    </div>
    <div id="employees-tab" style="display:${initialTab === "employees" ? "block" : "none"}">
      <div class="panel" id="emp-panel" style="display:none">
        <div class="panel-head"><h3>New employee</h3></div>
        <div class="panel-body">
          <form id="emp-form">
            <div class="form-grid">
              <div><label>Full name</label><input name="fullName" required /></div>
              <div><label>Position</label><input name="position" /></div>
              <div><label>Basic salary (ETB/mo)</label><input type="number" step="0.01" name="basicSalary" required /></div>
              <div><label>Transport allowance (non-taxable)</label><input type="number" step="0.01" name="transportAllowance" value="0" /></div>
              <div><label>Other allowance (taxable)</label><input type="number" step="0.01" name="otherAllowance" value="0" /></div>
              <div><label>Phone</label><input name="phone" /></div>
            </div>
            <button class="btn btn-primary" type="submit">Add employee</button>
          </form>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Employees</h3></div>
        ${table(
          ["Name", "Position", "Basic salary", "Transport", "Other allowance"],
          employees.map((e) => [esc(e.full_name), esc(e.position ?? "—"), `<span class="num">${money(e.basic_salary)}</span>`, `<span class="num">${money(e.transport_allowance)}</span>`, `<span class="num">${money(e.other_allowance)}</span>`]),
          "No employees yet."
        )}
      </div>
    </div>
    <div id="runs-tab" style="display:${initialTab === "runs" ? "block" : "none"}">
      <div class="panel">
        <div class="panel-head">
          <h3>Run payroll</h3>
        </div>
        <div class="panel-body">
          <form id="run-form" class="flex">
            <div style="max-width:200px"><label>Period</label><input type="month" name="period" value="${new Date().toISOString().slice(0,7)}" required /></div>
            <button class="btn btn-primary" type="submit" style="margin-top:20px">Run payroll</button>
          </form>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Payroll runs</h3></div>
        <div id="runs-table"></div>
      </div>
      <div class="panel" id="payslip-panel" style="display:none">
        <div class="panel-head"><h3 id="payslip-title">Payslips</h3></div>
        <div id="payslip-table"></div>
      </div>
    </div>
  `;

  view.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.onclick = () => {
      view.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("employees-tab").style.display = btn.dataset.tab === "employees" ? "block" : "none";
      document.getElementById("runs-tab").style.display = btn.dataset.tab === "runs" ? "block" : "none";
    };
  });

  document.getElementById("add-emp").onclick = () => {
    const p = document.getElementById("emp-panel");
    p.style.display = p.style.display === "none" ? "block" : "none";
  };

  document.getElementById("dl-emp-template").onclick = () => {
    const header = "fullName,position,basicSalary,transportAllowance,otherAllowance,tin,pensionNumber,phone";
    const example = "Abebe Kebede,Accountant,12000,600,500,0011122233,PEN-001,0911223344";
    downloadText("employee-import-template.csv", header + "\n" + example + "\n");
  };

  document.getElementById("import-emp").onclick = () => {
    document.getElementById("emp-csv-input").click();
  };

  document.getElementById("emp-csv-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    try {
      const text = await file.text();
      const rows = parseCsv(text);
      if (rows.length === 0) throw new Error("CSV has no data rows");
      const result = await api("/payroll/employees/import", { method: "POST", body: { employees: rows } });
      if (result.failed > 0) {
        const firstErrors = result.results.filter((r) => !r.ok).slice(0, 3).map((r) => `row ${r.row}: ${r.error}`).join("; ");
        toast(`Imported ${result.imported}, ${result.failed} failed (${firstErrors})`, result.imported === 0);
      } else {
        toast(`Imported ${result.imported} employee(s)`);
      }
      renderPayroll(view);
    } catch (err) { toast(err.message, true); }
  });

  document.getElementById("emp-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api("/payroll/employees", { method: "POST", body: {
        fullName: fd.get("fullName"), position: fd.get("position") || undefined,
        basicSalary: Number(fd.get("basicSalary")),
        transportAllowance: Number(fd.get("transportAllowance") || 0),
        otherAllowance: Number(fd.get("otherAllowance") || 0),
        phone: fd.get("phone") || undefined,
      }});
      toast("Employee added");
      renderPayroll(view);
    } catch (err) { toast(err.message, true); }
  });

  document.getElementById("run-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api("/payroll/runs", { method: "POST", body: { period: fd.get("period") } });
      toast("Payroll run created");
      renderPayroll(view, "runs");
    } catch (err) { toast(err.message, true); }
  });

  renderRunsTable(runs);

  function renderRunsTable(rows) {
    const el = document.getElementById("runs-table");
    if (!rows.length) { el.innerHTML = `<div class="empty">No payroll runs yet.</div>`; return; }
    el.innerHTML = `<table><thead><tr><th>Period</th><th class="num">Gross</th><th class="num">Income tax</th><th class="num">Pension (emp+er)</th><th class="num">Net pay</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows.map((r) => `
        <tr>
          <td>${esc(r.period)}</td>
          <td class="num">${money(r.total_gross)}</td>
          <td class="num">${money(r.total_income_tax)}</td>
          <td class="num">${money(r.total_pension_employee + r.total_pension_employer)}</td>
          <td class="num">${money(r.total_net)}</td>
          <td>${pill(r.status, STATUS_PILL[r.status] ?? "muted")}</td>
          <td class="flex">
            <button class="btn btn-sm view-payslips" data-id="${r.id}" data-period="${esc(r.period)}">Payslips</button>
            ${r.status === "draft" ? `<button class="btn btn-sm btn-primary finalize-run" data-id="${r.id}">Finalize</button>` : ""}
          </td>
        </tr>`).join("")}
      </tbody></table>`;

    el.querySelectorAll(".finalize-run").forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/payroll/runs/${btn.dataset.id}/finalize`, { method: "POST" });
          toast("Run finalized — posted to ledger & tax filings");
          renderPayroll(view, "runs");
        } catch (err) { toast(err.message, true); }
      };
    });
    el.querySelectorAll(".view-payslips").forEach((btn) => {
      btn.onclick = async () => {
        const slips = await api(`/payroll/runs/${btn.dataset.id}/payslips`);
        document.getElementById("payslip-panel").style.display = "block";
        document.getElementById("payslip-title").textContent = `Payslips — ${btn.dataset.period}`;
        document.getElementById("payslip-table").innerHTML = table(
          ["Employee", "Basic", "Gross", "Income tax", "Pension (emp)", "Net pay"],
          slips.map((s) => [esc(s.full_name), money(s.basic_salary), money(s.gross_salary), money(s.income_tax), money(s.pension_employee), `<b>${money(s.net_pay)}</b>`])
        );
      };
    });
  }
}

// ------------------------------------------------------------------- Tax

function lawPanelHtml(law) {
  const sev = { high: "danger", medium: "warn", low: "muted" };
  const updates = law.updates.filter((u) => u.status === "open");
  const updHtml = updates.length
    ? updates.map((u) => `<div class="law-card law-${esc(u.severity)}">
        <div class="law-head"><b>${esc(u.title)}</b>${pill(u.severity === "high" ? "Important" : u.severity === "medium" ? "Check" : "Note", sev[u.severity] ?? "muted")}</div>
        <div class="small">${esc(u.summary)}</div>
        <div class="small muted">${u.effective_from ? `<span>Effective ${esc(u.effective_from)}</span> · ` : ""}<span>Published ${esc(u.published_at)}</span>${u.source_url ? " · " : ""}${u.source_url ? `<a href="${esc(u.source_url)}" target="_blank" rel="noopener noreferrer">${esc(u.source_name || "Source")}</a>` : ""}</div></div>`).join("")
    : `<p class="small muted">No open law updates.</p>`;
  const ruleHtml = law.rules.map((r) => `<div class="rule-row">
      <div class="law-head"><b>${esc(r.title)}</b>${r.status === "review" ? pill("Check before relying on it", "warn") : r.status === "verified" ? pill("Checked against the official text", "ok") : r.status === "applied" ? pill("Updated, confirm with the gazette", "ok") : pill("Not yet verified", "muted")}</div>
      <div class="rule-grid">
        <div><div class="rule-label">What the app uses</div><div class="small">${esc(r.inApp)}</div></div>
        <div><div class="rule-label">What a source reports</div><div class="small">${r.reported ? esc(r.reported) : `<span class="muted">Nothing different reported</span>`}</div></div>
      </div>
      <div class="small muted">${esc(r.note)} <a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(r.sourceName)}</a></div></div>`).join("");
  return `<div class="panel" id="law-panel">
    <div class="panel-head"><h3>Tax rules &amp; law updates</h3>
      <span class="small muted">Official texts: ${law.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join(" · ")}</span></div>
    <div class="panel-body">
      <p class="small muted">Birritu does not read the government websites by itself. The rules below are what the app uses today, next to what published sources report. When a law changes, Birritu posts an update here and in the bell. Confirm figures with the official text or your accountant before filing.</p>
      ${updHtml}
    </div>
    <div class="panel-body rule-list">${ruleHtml}</div>
  </div>`;
}

async function renderTax(view) {
  document.getElementById("page-actions").innerHTML = "";
  const filings = Period.filter(await api("/tax/filings"), "period");
  const rates = await api("/tax/rates");
  const law = await api("/tax/rules").catch(() => null);

  view.innerHTML = `
    <div class="grid-cards">
      ${card("VAT rate", (+(rates.vatRate * 100).toFixed(2)) + "%", "Standard output VAT")}
      ${card("Withholding rate", (+(rates.withholdingRate * 100).toFixed(2)) + "%", "On qualifying purchases")}
      ${card("Pension — employee", (+(rates.pensionEmployeeRate * 100).toFixed(2)) + "%", "Of basic salary")}
      ${card("Pension — employer", (+(rates.pensionEmployerRate * 100).toFixed(2)) + "%", "Of basic salary")}
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3>Compute VAT &amp; withholding for a period</h3>
      </div>
      <div class="panel-body">
        <form id="compute-form" class="flex">
          <div style="max-width:200px"><label>Period</label><input type="month" name="period" value="${new Date().toISOString().slice(0,7)}" required /></div>
          <button class="btn btn-primary" type="submit" style="margin-top:20px">Compute</button>
        </form>
        <p class="small muted"><b>VAT</b> = VAT charged on invoices issued that month (less registered credit notes) <b>minus input VAT</b> you recorded on purchases that month. A negative result is a VAT credit; it is shown but <b>not</b> carried into later months automatically. <b>Withholding</b> comes from "Supplies &amp; Inventory" expenses (pre-VAT value). Payroll income tax &amp; pension are added when a payroll run is finalized. A filing marked filed/paid is locked and will not change on recompute.</p>
      </div>
    </div>
    ${law ? lawPanelHtml(law) : ""}
    <div class="panel">
      <div class="panel-head"><h3>Tax filings</h3></div>
      <div id="filings-table"></div>
    </div>
  `;

  document.getElementById("compute-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api(`/tax/compute/${fd.get("period")}`, { method: "POST" });
      toast("Computed");
      renderTax(view);
    } catch (err) { toast(err.message, true); }
  });

  renderFilings(filings);

  function renderFilings(rows) {
    const el = document.getElementById("filings-table");
    if (!rows.length) { el.innerHTML = `<div class="empty">No tax filings yet.</div>`; return; }
    el.innerHTML = `<table><thead><tr><th>Period</th><th>Type</th><th class="num">Base</th><th class="num">Tax</th><th>Due date</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows.map((f) => `
        <tr>
          <td>${esc(f.period)}</td>
          <td>${pill(f.tax_type.replace(/_/g, " "), "muted")}</td>
          <td class="num">${money(f.base_amount)}</td>
          <td class="num">${money(f.tax_amount)}${(() => {
            if (!f.detail) return "";
            try {
              const d = JSON.parse(f.detail);
              return `<div class="muted small">output ${money(d.outputVat)} − input ${money(d.inputVat)}${d.netVat < 0 ? "<br><b>VAT credit — nothing to pay</b>" : ""}</div>`;
            } catch { return ""; }
          })()}</td>
          <td>${esc(f.due_date ?? "—")}</td>
          <td>${pill(f.status, STATUS_PILL[f.status] ?? "muted")}</td>
          <td>${f.status !== "paid" ? `<select class="status-select small" data-id="${f.id}">
              <option value="">Update…</option>
              <option value="filed">Mark filed</option>
              <option value="paid">Mark paid</option>
            </select>` : ""}</td>
        </tr>`).join("")}
      </tbody></table>`;
    el.querySelectorAll(".status-select").forEach((sel) => {
      sel.onchange = async () => {
        if (!sel.value) return;
        await api(`/tax/filings/${sel.dataset.id}/status`, { method: "PATCH", body: { status: sel.value } });
        toast("Updated");
        renderTax(view);
      };
    });
  }
}
