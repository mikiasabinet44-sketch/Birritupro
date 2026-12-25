import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, "app.db");
export const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA foreign_keys = ON");

const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
db.exec(schema);

/** Adds a column to an existing table if it isn't there yet (idempotent in-place migration). */
export function ensureColumn(table: string, column: string, ddl: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
}

// ---- Migrations: branch awareness on the original tables ----
const BRANCHED_TABLES = ["transactions", "invoices", "employees", "payment_events", "payroll_runs"];
for (const t of BRANCHED_TABLES) ensureColumn(t, "branch_id", "TEXT REFERENCES branches(id)");

// ---- Migrations: API-sourced payments, input VAT, tax filing detail ----
ensureColumn("payment_events", "channel", "TEXT NOT NULL DEFAULT 'sms'");   // 'sms' | 'api'
ensureColumn("payment_events", "external_id", "TEXT");
ensureColumn("payment_events", "bill_id", "TEXT");
ensureColumn("bills", "reg_irn", "TEXT");        // registration number from the e-invoicing system
ensureColumn("bills", "reg_qr", "TEXT");
ensureColumn("bills", "reg_mode", "TEXT");
ensureColumn("bills", "reg_error", "TEXT");        // last registration failure, shown on the Tax documents panel
ensureColumn("bills", "registered_at", "TEXT");                         // set when the payment settled a restaurant / shop bill                     // the sender's own id, used to make retries safe
ensureColumn("transactions", "input_vat", "REAL NOT NULL DEFAULT 0");      // VAT paid on a purchase, claimable against output VAT
ensureColumn("tax_filings", "detail", "TEXT");                             // JSON breakdown (e.g. output VAT, input VAT, net)

// ---- Migration: allow the NIB and Berhan providers in older databases ----
// SQLite cannot change a CHECK constraint, so an existing payment_events table is rebuilt once with the wider list.
{
  const row = db.prepare(`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'payment_events'`).get() as { sql: string } | undefined;
  if (row && !row.sql.includes("'BERHAN'")) {
    const widened = row.sql.replace("'CBE','TELEBIRR','BOA','UNKNOWN'", "'CBE','TELEBIRR','BOA','NIB','BERHAN','UNKNOWN'");
    if (widened !== row.sql) {
      db.exec("PRAGMA foreign_keys = OFF");
      try {
        db.exec("BEGIN");
        db.exec(widened.replace(/CREATE TABLE\s+(?:IF NOT EXISTS\s+)?"?payment_events"?/i, "CREATE TABLE payment_events_new"));
        db.exec("INSERT INTO payment_events_new SELECT * FROM payment_events");
        db.exec("DROP TABLE payment_events");
        db.exec("ALTER TABLE payment_events_new RENAME TO payment_events");
        db.exec("COMMIT");
      } catch (e) { try { db.exec("ROLLBACK"); } catch { /* nothing to undo */ } throw e; }
      finally { db.exec("PRAGMA foreign_keys = ON"); }
    }
  }
}
db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS uq_payment_external ON payment_events(channel, external_id) WHERE external_id IS NOT NULL`);

/** Every installation has exactly one head office; it is the default branch for anything not explicitly assigned. */
export function getHeadOfficeId(): string {
  const row = db.prepare(`SELECT id FROM branches WHERE is_head_office = 1 ORDER BY created_at LIMIT 1`).get() as { id: string } | undefined;
  if (row) return row.id;
  const id = crypto.randomUUID();
  db.prepare(`INSERT INTO branches (id, code, name, is_head_office) VALUES (?, 'HO', 'Head Office', 1)`).run(id);
  return id;
}

const HO = getHeadOfficeId();
// Data created before branches existed belongs to the head office.
// (payroll_runs.branch_id stays NULL on purpose: NULL means "covers all branches".)
for (const t of ["transactions", "invoices", "employees", "payment_events"]) {
  db.prepare(`UPDATE ${t} SET branch_id = ? WHERE branch_id IS NULL`).run(HO);
}

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_txn_branch_date ON transactions(branch_id, date);
  CREATE INDEX IF NOT EXISTS idx_inv_branch ON invoices(branch_id);
  CREATE INDEX IF NOT EXISTS idx_stock_product_branch ON stock_movements(product_id, branch_id);
  CREATE INDEX IF NOT EXISTS idx_einv_invoice ON einvoices(invoice_id);
`);

/** Runs fn inside a BEGIN/COMMIT block, rolling back on error (node:sqlite has no built-in .transaction() helper). */
export function runInTransaction<T>(fn: () => T): T {
  db.exec("BEGIN");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function getSetting(key: string): string | null {
  const row = db.prepare(`SELECT value FROM settings WHERE key = ?`).get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function setSetting(key: string, value: string) {
  db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`).run(key, value);
}

// Baseline law update every server starts with (added once, on any database, new or old).
{
  const title = "Income Tax (Amendment) Proclamation No. 1395/2025";
  const have = db.prepare(`SELECT 1 FROM law_updates WHERE title = ?`).get(title);
  if (!have) {
    db.prepare(`INSERT INTO law_updates (id, published_at, effective_from, topic, title, summary, source_name, source_url, severity) VALUES (?,?,?,?,?,?,?,?,?)`).run(
      "law-1395-2025", "2025-12-17", "2025-07-08", "income_tax", title,
      "Reported changes: new monthly employment income tax brackets (0% to ETB 2,000 up to 35% above ETB 14,000) and withholding of 3% on goods over ETB 20,000 and services over ETB 10,000. Birritu has not changed its payroll calculation yet; confirm against the official text first.",
      "EY Global Tax Alert (a summary, not the law)", "https://www.ey.com/en_gl/technical/tax-alerts/ethiopia-issues-a-new-income-tax-proclamation", "high");
  }
  // Birritu now applies the proclamation (from law-firm summaries): say so on the existing row, and lower the alarm.
  db.prepare(`UPDATE law_updates SET severity = 'low', summary = ?, source_name = ?, source_url = ? WHERE id = 'law-1395-2025'`).run(
    "Birritu follows this proclamation and the figures are checked against the official gazette text: the new monthly employment income tax brackets (0% to ETB 2,000 up to 35% above ETB 14,000) for income from 8 July 2025, and 3% withholding on payments for goods over ETB 20,000 and services over ETB 10,000 from 7 August 2025. Whether your business must withhold depends on the Authority's directive, so confirm that.",
    "Federal Negarit Gazette No. 64, 1 Sept 2025: Proclamation 1395/2025 (official text)",
    "https://www.mor.gov.et/domestic-law-proclamation");
}

export default db;
