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
      id: "vat_rate", topic: "vat", title: "VAT standard rate",
      inApp: pct(RATES.vatRate), reported: null, status: "unchecked",
      note: "In use. Not yet checked line by line against the current official text.",
      sourceName: "Ministry of Revenues", sourceUrl: "https://mor.gov.et",
    },
    {
      id: "pension", topic: "pension", title: "Pension contributions (private organizations)",
      inApp: `${pct(RATES.pensionEmployeeRate)} employee and ${pct(RATES.pensionEmployerRate)} employer, on basic salary`,
      reported: null, status: "unchecked",
      note: "In use. Not yet checked against the current official text. Public-sector employers follow separate rules.",
      sourceName: "Ministry of Justice: Laws of Ethiopia", sourceUrl: "https://laws.moj.gov.et",
    },
    {
      id: "paye_deadline", topic: "deadline", title: "When PAYE must be paid",
      inApp: "Reminders from the filing due date (Gregorian month)",
      reported: "Withheld employment income tax is due by the end of the month after the income month, counted in the Ethiopian calendar. For December pay that is about 7 or 8 February.",
      status: "unchecked",
      note: "Birritu now also warns about this Ethiopian-calendar date. Confirm the exact day with the Ministry.",
      sourceName: "PwC Worldwide Tax Summaries: Ethiopia", sourceUrl: "https://taxsummaries.pwc.com/ethiopia/individual/tax-administration",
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
  return iso(jdnToG(ethToJdn(ey, em, ecLen(ey, em))));
}
