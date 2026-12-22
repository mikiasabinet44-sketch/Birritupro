import db, { getSetting, setSetting, runInTransaction } from "../db/index.js";
import { createEInvoiceDoc, getAdapter, qrFor, type EInvoicePayload } from "./einvoice.js";
import { registerReceipt } from "./sales.js";
import { cancelInvoiceCore } from "./invoicing.js";
import { round2 } from "./branch.js";

/**
 * One list for everything that must reach the tax system: paid sales (bills from the till / app) and invoices.
 * Each row says whether it is registered, waiting, or failed, so nothing is silently missing.
 */
export type TaxDoc = {
  kind: "sale" | "invoice"; id: string; number: string; date: string; customer: string | null; total: number;
  status: "registered" | "pending" | "failed"; irn: string | null; error: string | null; branch: string | null;
};

export function listTaxDocs(branchId: string | null, limit = 400): TaxDoc[] {
  const bw = branchId ? " AND b.branch_id = ?" : "";
  const iw = branchId ? " AND i.branch_id = ?" : "";
  const p = branchId ? [branchId] : [];
  const sales = db.prepare(
    `SELECT b.id, b.number, substr(COALESCE(b.paid_at, b.created_at),1,10) AS date, b.customer_name AS customer, b.total, b.reg_irn AS irn, b.reg_error AS error, br.code AS branch
       FROM bills b LEFT JOIN branches br ON br.id = b.branch_id WHERE b.status = 'paid'${bw}`
  ).all(...p) as any[];
  const invoices = db.prepare(
    `SELECT i.id, i.invoice_number AS number, i.issue_date AS date, c.name AS customer, i.total_amount AS total, br.code AS branch,
            (SELECT status FROM einvoices e WHERE e.invoice_id = i.id AND e.doc_type = 'invoice' AND e.status != 'cancelled' ORDER BY e.seq DESC LIMIT 1) AS estatus,
            (SELECT irn FROM einvoices e WHERE e.invoice_id = i.id AND e.doc_type = 'invoice' AND e.status = 'registered' ORDER BY e.seq DESC LIMIT 1) AS irn,
            (SELECT submission_log FROM einvoices e WHERE e.invoice_id = i.id AND e.doc_type = 'invoice' AND e.status = 'rejected' ORDER BY e.seq DESC LIMIT 1) AS log
       FROM invoices i LEFT JOIN customers c ON c.id = i.customer_id LEFT JOIN branches br ON br.id = i.branch_id
      WHERE i.status != 'cancelled'${iw}`
  ).all(...p) as any[];

  const out: TaxDoc[] = [];
  for (const s of sales) {
    out.push({ kind: "sale", id: s.id, number: s.number, date: s.date, customer: s.customer, total: round2(s.total), irn: s.irn ?? null, branch: s.branch ?? null,
      status: s.irn ? "registered" : s.error ? "failed" : "pending", error: s.irn ? null : s.error ?? null });
  }
  for (const i of invoices) {
    let error: string | null = null;
    if (i.estatus === "rejected") { try { error = JSON.parse(i.log ?? "{}").errors?.[0] ?? "rejected"; } catch { error = "rejected"; } }
    out.push({ kind: "invoice", id: i.id, number: i.number, date: i.date, customer: i.customer, total: round2(i.total), irn: i.irn ?? null, branch: i.branch ?? null,
      status: i.estatus === "registered" ? "registered" : i.estatus === "rejected" ? "failed" : "pending", error });
  }
  out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return out.slice(0, limit);
}

export function taxDocSummary(docs: TaxDoc[]) {
  const by = (k: TaxDoc["kind"]) => {
    const d = docs.filter((x) => x.kind === k);
    return { total: d.length, registered: d.filter((x) => x.status === "registered").length, pending: d.filter((x) => x.status === "pending").length, failed: d.filter((x) => x.status === "failed").length };
  };
  return { sales: by("sale"), invoices: by("invoice") };
}

/**
 * A sale that was also typed in as an invoice (same day, same customer, same total) would be counted twice in sales and VAT.
 * Listed so a person can cancel one of them. Only flagged when the customer name is present and identical.
 */
export function possibleDoubleEntries(branchId: string | null) {
  const w = branchId ? " AND b.branch_id = ?" : "";
  return db.prepare(
    `SELECT b.number AS sale_number, i.invoice_number, b.total, i.issue_date AS date, b.customer_name AS customer
       FROM bills b JOIN invoices i ON LOWER(TRIM(b.customer_name)) = (SELECT LOWER(TRIM(name)) FROM customers WHERE id = i.customer_id)
        AND ABS(b.total - i.total_amount) < 0.01 AND substr(COALESCE(b.paid_at, b.created_at),1,10) = i.issue_date
      WHERE b.status = 'paid' AND i.status != 'cancelled' AND b.customer_name IS NOT NULL AND TRIM(b.customer_name) != ''${w} LIMIT 50`
  ).all(...(branchId ? [branchId] : []));
}

async function registerEInvoiceRow(e: any): Promise<{ ok: boolean; error?: string }> {
  const payload = JSON.parse(e.payload) as EInvoicePayload;
  const r = await getAdapter().register({ docNumber: e.doc_number, payload, chainHash: e.chain_hash });
  const now = new Date().toISOString();
  if (!r.ok) {
    db.prepare(`UPDATE einvoices SET status = 'rejected', registration_mode = ?, submission_log = ? WHERE id = ?`).run(r.mode, JSON.stringify({ at: now, errors: r.errors }), e.id);
    return { ok: false, error: r.errors?.[0] ?? "rejected" };
  }
  runInTransaction(() => {
    db.prepare(`UPDATE einvoices SET status = 'registered', irn = ?, registration_mode = ?, registered_at = ?, qr_data = ?, submission_log = ? WHERE id = ?`)
      .run(r.irn, r.mode, now, r.qr ?? qrFor(payload, e.chain_hash, r.irn ?? null), JSON.stringify({ at: now, ok: true }), e.id);
    if (e.doc_type === "credit_note") cancelInvoiceCore(e.invoice_id); // a registered credit note is what reverses the sale
  });
  return { ok: true };
}

let running = false;
export type RunResult = { created: number; registered: number; failed: number; firstError: string | null; mode: string; ranAt: string };

/** Creates the missing e-invoice documents, then registers everything that is waiting (invoices, credit notes, paid sales). */
export async function runTaxDocs(): Promise<RunResult> {
  if (running) throw new Error("a registration run is already in progress");
  running = true;
  const res: RunResult = { created: 0, registered: 0, failed: 0, firstError: null, mode: getAdapter().mode, ranAt: new Date().toISOString() };
  const fail = (m: string) => { res.failed++; res.firstError ??= m; };
  try {
    // Seller details are written into every document and cannot be edited afterwards, so check them before making any.
    const tin = (getSetting("company_tin") ?? "").trim();
    if (!getSetting("company_name") || !/^\d{10}$/.test(tin)) {
      res.failed = 1; res.firstError = "Set your business name and a 10-digit TIN in Branches & settings first; nothing was sent.";
      setSetting("taxdocs_last_run", JSON.stringify(res));
      return res;
    }
    // Documents made earlier with different seller details were never registered and can never be accepted: replace them.
    const stale = db.prepare(`SELECT id, invoice_id, payload FROM einvoices WHERE doc_type = 'invoice' AND status IN ('pending','rejected')`).all() as any[];
    for (const d of stale) {
      let sellerTin = ""; try { sellerTin = JSON.parse(d.payload).seller?.tin ?? ""; } catch { /* keep empty */ }
      if (sellerTin !== tin) db.prepare(`UPDATE einvoices SET status = 'cancelled', submission_log = ? WHERE id = ?`).run(JSON.stringify({ at: res.ranAt, note: "replaced: seller details changed" }), d.id);
    }
    // 1) invoices that have no e-invoice document yet
    const missing = db.prepare(
      `SELECT id FROM invoices i WHERE i.status != 'cancelled'
         AND NOT EXISTS (SELECT 1 FROM einvoices e WHERE e.invoice_id = i.id AND e.doc_type = 'invoice' AND e.status IN ('pending','registered','rejected'))
       ORDER BY issue_date LIMIT 100`
    ).all() as Array<{ id: string }>;
    for (const m of missing) {
      try { runInTransaction(() => createEInvoiceDoc(m.id, "invoice")); res.created++; }
      catch (e: any) { fail(e?.message ?? "could not create the document"); if (res.failed >= 3) break; } // e.g. TIN not set: it would fail for every invoice
    }
    // 2) documents waiting or rejected earlier
    if (res.failed < 3) {
      const docs = db.prepare(`SELECT * FROM einvoices WHERE status IN ('pending','rejected') ORDER BY seq LIMIT 100`).all() as any[];
      for (const d of docs) {
        const out = await registerEInvoiceRow(d);
        if (out.ok) res.registered++; else { fail(out.error ?? "rejected"); if (res.failed >= 3) break; }
      }
    }
    // 3) paid sales without a registration number
    if (res.failed < 3) {
      const bills = db.prepare(`SELECT id FROM bills WHERE status = 'paid' AND reg_irn IS NULL ORDER BY paid_at LIMIT 100`).all() as Array<{ id: string }>;
      for (const b of bills) {
        let out: { ok: boolean; errors?: string[] };
        try { out = await registerReceipt(b.id); } catch (e: any) { out = { ok: false, errors: [e?.message ?? "failed"] }; }
        if (out.ok) { res.registered++; db.prepare(`UPDATE bills SET reg_error = NULL WHERE id = ?`).run(b.id); }
        else { fail(out.errors?.[0] ?? "rejected"); db.prepare(`UPDATE bills SET reg_error = ? WHERE id = ?`).run(String(out.errors?.[0] ?? "rejected").slice(0, 300), b.id); if (res.failed >= 3) break; }
      }
    }
  } finally { running = false; }
  setSetting("taxdocs_last_run", JSON.stringify(res));
  return res;
}

export const autoRegisterOn = () => getSetting("auto_register") === "1";
export const lastRun = (): RunResult | null => { try { return JSON.parse(getSetting("taxdocs_last_run") ?? "null"); } catch { return null; } };

/** Called by the server every few minutes; does nothing unless automatic registration is switched on. */
export function startAutoRegister(everyMs = 5 * 60 * 1000) {
  const t = setInterval(() => { if (autoRegisterOn()) runTaxDocs().catch(() => {}); }, everyMs);
  t.unref?.();
}
