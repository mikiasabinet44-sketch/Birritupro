/**
 * What Birritu knows about Ethiopian tax rules, and how sure it is.
 *
 * The official texts are published by the Ministry of Revenues (mor.gov.et) and the Ministry of Justice
 * (laws.moj.gov.et). Birritu does not read those sites by itself: a person reads them, and the rules below
 * and the entries in law_updates are what the app then acts on. Each rule says what the app currently
 * uses, what a source reports, and whether the two agree.
 */
import { RATES } from "./taxEngine.js";

export type RuleStatus = "unchecked" | "review" | "applied" | "verified";
export interface Rule {
  id: string;
  topic: string;
  title: string;
  inApp: string;          // what the calculations use today
  reported: string | null; // what a source reports as the current rule, when it differs or adds detail
  status: RuleStatus;      // review = a source reports a change the app has not made yet; applied = the app follows the new rule (from summaries); verified = checked against the official text
  note: string;
  sourceName: string;
  sourceUrl: string;
}

const pct = (n: number) => `${+(n * 100).toFixed(2)}%`;

export const OFFICIAL_SOURCES = [
  { name: "Ministry of Revenues", url: "https://mor.gov.et" },
  { name: "Ministry of Justice: Laws of Ethiopia", url: "https://laws.moj.gov.et" },
];

export function ruleRegister(): Rule[] {
  return [
    {
      id: "income_tax_brackets", topic: "income_tax", title: "Employment income tax (monthly brackets)",
      inApp: "From July 2025: 0% up to ETB 2,000, 15% to 4,000, 20% to 7,000, 25% to 10,000, 30% to 14,000 and 35% above ETB 14,000 (Proclamation 1395/2025). Earlier months keep the 2016 brackets.",
      reported: "Article 11 of the official text has exactly these brackets. It applies to income derived from 8 July 2025.",
      status: "verified",
      note: "Checked against the official gazette text.",
      sourceName: "Federal Negarit Gazette No. 64, 1 Sept 2025: Proclamation 1395/2025 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "withholding", topic: "withholding", title: "Withholding tax on domestic payments",
      inApp: "From August 2025: 3% on a single payment for goods over ETB 20,000. Before that: 2% over ETB 10,000.",
      reported: "Article 97: 3% of the gross payment for goods over ETB 20,000 in one transaction or supply contract, and for services over ETB 10,000 in one supply contract. 30% when the supplier gives no TIN and business licence. In force from 7 August 2025.",
      status: "verified",
      note: "Rate and thresholds are checked against the official text. The text excepts some payers (micro enterprises, government agencies and non-profit organisations among them) and says other taxpayers withhold when the Authority's directive requires it. The app does not know if your business must withhold, does not separate services, and does not check supplier TINs, so confirm these with the Authority.",
      sourceName: "Federal Negarit Gazette No. 64, 1 Sept 2025: Proclamation 1395/2025 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "late_payment", topic: "penalties", title: "Late payment penalty and interest",
      inApp: "Overdue filings raise an alert that shows an estimated late penalty. Interest is not calculated.",
      reported: "Article 105: 5% of the unpaid tax for the first month or part of a month after the due date, then 2% for each further month or part of a month, up to the amount of the tax. Article 37: simple daily interest at the highest commercial lending rate of the previous quarter plus 15%. A due date on a Saturday, Sunday or public holiday moves to the next business day (Article 83).",
      status: "verified",
      note: "The penalty shown is an estimate and the app does not know public holidays. The Authority's own assessment is the one that counts.",
      sourceName: "Tax Administration Proclamation 983/2016 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "withholding_penalty", topic: "penalties", title: "Penalty for not withholding or not paying withheld tax",
      inApp: "Not calculated.",
      reported: "10% of the tax that should have been withheld, or that was withheld and not paid to the Authority (Article 106(1)). The manager and the chief accountant each owe ETB 2,000 on top.",
      status: "verified",
      note: "Shown for information. Confirm with the Authority whether your business must withhold.",
      sourceName: "Tax Administration Proclamation 983/2016 and amendment 1434/2026 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "tax_invoice", topic: "invoices", title: "Tax invoice and e-invoice duties",
      inApp: "Birritu Pro creates numbered invoices. Registering e-invoices with the Ministry is only in test mode and is not connected.",
      reported: "Not issuing a tax invoice when required costs ETB 100,000 for each invoice not issued, and the Authority cannot waive it (Article 125, from Proclamation 1434/2026, in force from 30 July 2026). Understating the price on an invoice is a criminal offence. The Authority will issue a directive on electronic tax systems and QR-coded e-invoices.",
      status: "verified",
      note: "Issue a tax invoice every time one is required. Watch for the Authority's e-invoice directive before relying on the test mode.",
      sourceName: "Proclamation 1434/2026, Federal Negarit Gazette No. 48, 30 July 2026 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "vat_rate", topic: "vat", title: "VAT rate",
      inApp: pct(RATES.vatRate) + " on taxable supplies",
      reported: "Article 8: 15% on taxable supplies and 0% on zero-rated supplies (Article 9). Exempt supplies carry no VAT (Article 10).",
      status: "verified",
      note: "The 15% rate is checked against the official text. The app applies one rate per product line, so mark zero-rated and exempt products yourself.",
      sourceName: "Value Added Tax Proclamation 1341/2024, Federal Negarit Gazette No. 61, 21 Aug 2024 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "vat_registration", topic: "vat", title: "VAT registration",
      inApp: "Not checked by the app. Birritu assumes the business is registered when it adds VAT.",
      reported: "Articles 12 and 13: a business must register when its taxable supplies in 12 months exceed ETB 2,000,000, or another amount set by the Ministry's directive. Voluntary registration is possible from ETB 1,000,000. Failing to register costs ETB 2,000 for each month (983/2016, Article 107).",
      status: "verified",
      note: "If your yearly sales are near ETB 2,000,000, ask the Authority about registering.",
      sourceName: "Value Added Tax Proclamation 1341/2024, Federal Negarit Gazette No. 61, 21 Aug 2024 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "vat_filing", topic: "vat", title: "VAT return and payment",
      inApp: "Birritu reminds you on the 10th of the next month.",
      reported: "Articles 58 and 59: the return is due on or before the last day of the calendar month after the period, and the net VAT is due at the same time. A return is required even when nothing is payable. A tax invoice must be issued at the time of the supply (Article 52); small cash sales may use a simplified invoice or none unless the buyer asks, up to the amount in the regulations.",
      status: "verified",
      note: "The 10th is earlier than the legal date, so you have time to file. The text says \"calendar month\"; confirm with the Authority whether that means the Ethiopian calendar.",
      sourceName: "Value Added Tax Proclamation 1341/2024, Federal Negarit Gazette No. 61, 21 Aug 2024 (official text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "pension", topic: "pension", title: "Pension contributions (private organizations)",
      inApp: `${pct(RATES.pensionEmployeeRate)} employee and ${pct(RATES.pensionEmployerRate)} employer, on basic salary`,
      reported: null, status: "unchecked",
      note: "In use. The income tax law makes the employer's pension contribution tax-free up to 15% of salary, but the 7% and 11% rates come from the private-sector pension law, which has not been checked here. Public-sector employers follow separate rules.",
      sourceName: "Ministry of Justice: Laws of Ethiopia", sourceUrl: "https://laws.moj.gov.et",
    },
    {
      id: "paye_deadline", topic: "deadline", title: "When PAYE must be paid",
      inApp: "A reminder on the 10th of the next month, and a warning at the Ethiopian-calendar date below.",
      reported: "Article 97: whoever withholds tax must pay it to the Authority within 30 days after the end of the month in which the payment was made, and file the approved form with it. Article 96: the payer gives the person paid a receipt showing the tax withheld.",
      status: "verified",
      note: "The 30 days follow the month of payment. Birritu counts months in the Ethiopian calendar and moves a weekend date to Monday. A pay month that straddles two Ethiopian months may be off by a few days, so confirm the exact day with the Authority.",
      sourceName: "Federal Income Tax Proclamation 979/2016 (official Amharic text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
    {
      id: "exempt_allowances", topic: "income_tax", title: "Tax-free allowances on pay",
      inApp: "The transport allowance on each employee is treated as tax-free in full.",
      reported: "Article 65: these are tax-free for the employee: medical treatment paid by the employer, a transport allowance under the employment contract, a hardship allowance, travel costs and per diem on work trips, and free food and drink in mining, manufacturing and farming businesses. The Ministry sets limits by directive for several of them. The employer's pension or provident fund contribution is tax-free up to 15% of the monthly salary.",
      status: "review",
      note: "The law ties the transport and other allowances to limits in the Ministry's directive, which I have not seen. Until you check it, a large allowance may be taxed more than the app shows. Ask your accountant for the current limit.",
      sourceName: "Federal Income Tax Proclamation 979/2016 (official Amharic text)", sourceUrl: "https://www.mor.gov.et/domestic-law-proclamation",
    },
  ];
}

// ---------- Ethiopian calendar (same maths as the pickers in the app)
const EC_BASE = 1723856;
const gToJdn = (y: number, m: number, d: number) => { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; };
const jdnToG = (j: number) => { const a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153); return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 }; };
const jdnToEth = (j: number) => { const r = (j - EC_BASE) % 1461, n = (r % 365) + 365 * Math.floor(r / 1460); return { y: 4 * Math.floor((j - EC_BASE) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460), m: Math.floor(n / 30) + 1, d: (n % 30) + 1 }; };
const ethToJdn = (y: number, m: number, d: number) => EC_BASE + 365 * y + Math.floor(y / 4) + 30 * (m - 1) + d - 1;
const ecLen = (y: number, m: number) => (m < 13 ? 30 : y % 4 === 3 ? 6 : 5);
const iso = (g: { y: number; m: number; d: number }) => `${g.y}-${String(g.m).padStart(2, "0")}-${String(g.d).padStart(2, "0")}`;

/**
 * Legal date for paying PAYE withheld on income of the Gregorian month `period` (YYYY-MM):
 * the last day of the Ethiopian month after the one in which that Gregorian month ends. Returns YYYY-MM-DD.
 */
export function payeDeadline(period: string): string {
  const y = +period.slice(0, 4), m = +period.slice(5, 7);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const e = jdnToEth(gToJdn(y, m, lastDay));
  let ey = e.y, em = e.m + 1;
  if (em > 13) { em = 1; ey += 1; }
  return nextBusinessDay(iso(jdnToG(ethToJdn(ey, em, ecLen(ey, em)))));
}

/** A due date on a Saturday or Sunday moves to the next business day (Tax Administration Proclamation 983/2016, Article 83). Public holidays are not known to the app. */
export function nextBusinessDay(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00Z");
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Estimated late payment penalty (983/2016, Article 105): 5% of the unpaid tax for the first month or part of it,
 * plus 2% for each further month or part of a month, never more than the tax itself. Interest (Article 37) is not included.
 */
export function latePenaltyEstimate(unpaidTax: number, daysLate: number): number {
  if (unpaidTax <= 0 || daysLate <= 0) return 0;
  const extraMonths = Math.max(0, Math.ceil(daysLate / 30) - 1);
  const pct = Math.min(1, 0.05 + 0.02 * extraMonths);
  return Math.round(unpaidTax * pct * 100) / 100;
}
