/**
 * Ethiopian tax calculations (simplified).
 *
 * Rates below follow Income Tax (Amendment) Proclamation No. 1395/2025 (from law-firm and
 * Big-4 summaries; the gazette text still needs checking) and keep the Proclamation 979/2016
 * brackets for earlier months ( Private Organizations' Pension
 * Proclamation 1268/2022 contribution rates, and the standard 15% VAT
 * under Proclamation 1341/2024). Tax law changes periodically — treat these
 * as a configurable starting point (see RATES below) and verify against the
 * current Ministry of Revenue schedule before relying on this for an actual
 * filing.
 */

export const RATES = {
  vatRate: 0.15,
  withholdingRate: 0.03, // domestic withholding since 7 Aug 2025 (Proclamation 1395/2025); see withholdingRule()
  pensionEmployeeRate: 0.07,
  pensionEmployerRate: 0.11,
};

type Bracket = { upTo: number; rate: number; deduction: number };

// Monthly employment income tax from income derived on or after 8 July 2025
// (Income Tax (Amendment) Proclamation No. 1395/2025). Deduction = tax already due on the lower brackets.
export const INCOME_TAX_BRACKETS: Bracket[] = [
  { upTo: 2000, rate: 0, deduction: 0 },
  { upTo: 4000, rate: 0.15, deduction: 300 },
  { upTo: 7000, rate: 0.20, deduction: 500 },
  { upTo: 10000, rate: 0.25, deduction: 850 },
  { upTo: 14000, rate: 0.30, deduction: 1350 },
  { upTo: Infinity, rate: 0.35, deduction: 2050 },
];

// Before that date: Proclamation 979/2016 brackets, kept so older pay periods stay as they were calculated.
export const INCOME_TAX_BRACKETS_2016: Bracket[] = [
  { upTo: 600, rate: 0, deduction: 0 },
  { upTo: 1650, rate: 0.10, deduction: 60 },
  { upTo: 3200, rate: 0.15, deduction: 142.5 },
  { upTo: 5250, rate: 0.20, deduction: 302.5 },
  { upTo: 7800, rate: 0.25, deduction: 565 },
  { upTo: 10900, rate: 0.30, deduction: 955 },
  { upTo: Infinity, rate: 0.35, deduction: 1500 },
];

/** First pay month taxed under Proclamation 1395/2025 (it applies from 8 July 2025). */
export const NEW_PAYE_FROM = "2025-07";
/** First month of the new withholding rule (applies from 7 August 2025). */
export const NEW_WITHHOLDING_FROM = "2025-08";

export function currentPeriod(): string { return new Date().toISOString().slice(0, 7); }

/** Monthly employment income tax using the progressive-bracket-with-deduction method. `period` is 'YYYY-MM' (default: this month). */
export function calcIncomeTax(taxableMonthlyIncome: number, period: string = currentPeriod()): number {
  if (taxableMonthlyIncome <= 0) return 0;
  const table = period >= NEW_PAYE_FROM ? INCOME_TAX_BRACKETS : INCOME_TAX_BRACKETS_2016;
  const bracket = table.find((b) => taxableMonthlyIncome <= b.upTo)!;
  const tax = taxableMonthlyIncome * bracket.rate - bracket.deduction;
  return Math.max(0, Math.round(tax * 100) / 100);
}

export interface PayrollCalcInput {
  basicSalary: number;
  taxableAllowance?: number;    // e.g. position/house allowance - taxable
  nonTaxableAllowance?: number; // e.g. transport allowance up to the exempt cap - not taxed
  otherDeductions?: number;
  period?: string;              // pay month 'YYYY-MM': decides which tax brackets apply
}

export interface PayrollCalcResult {
  grossSalary: number;
  taxableIncome: number;
  incomeTax: number;
  pensionEmployee: number;
  pensionEmployer: number;
  otherDeductions: number;
  netPay: number;
}

export function calcPayroll(input: PayrollCalcInput): PayrollCalcResult {
  const taxableAllowance = input.taxableAllowance ?? 0;
  const nonTaxableAllowance = input.nonTaxableAllowance ?? 0;
  const otherDeductions = input.otherDeductions ?? 0;

  const grossSalary = input.basicSalary + taxableAllowance + nonTaxableAllowance;
  // Pension is calculated on basic salary only, per Ethiopian pension rules.
  const pensionEmployee = Math.round(input.basicSalary * RATES.pensionEmployeeRate * 100) / 100;
  const pensionEmployer = Math.round(input.basicSalary * RATES.pensionEmployerRate * 100) / 100;

  const taxableIncome = input.basicSalary + taxableAllowance - pensionEmployee; // pension is tax-deductible
  const incomeTax = calcIncomeTax(taxableIncome, input.period);

  const netPay = grossSalary - incomeTax - pensionEmployee - otherDeductions;

  return {
    grossSalary: round2(grossSalary),
    taxableIncome: round2(taxableIncome),
    incomeTax: round2(incomeTax),
    pensionEmployee: round2(pensionEmployee),
    pensionEmployer: round2(pensionEmployer),
    otherDeductions: round2(otherDeductions),
    netPay: round2(netPay),
  };
}

export function calcVat(exclusiveAmount: number): number {
  return round2(exclusiveAmount * RATES.vatRate);
}

/**
 * Domestic withholding on a purchase paid in `period`. Since 7 Aug 2025: 3% when a single payment for goods is over
 * ETB 20,000 (services: over ETB 10,000). Before that: 2% over ETB 10,000. `amount` is the value before VAT.
 * The app records purchases by category, so it treats "Supplies & Inventory" as goods.
 */
export function withholdingRule(period: string = currentPeriod()) {
  return period >= NEW_WITHHOLDING_FROM
    ? { rate: 0.03, goodsThreshold: 20000, servicesThreshold: 10000 }
    : { rate: 0.02, goodsThreshold: 10000, servicesThreshold: 3000 };
}

export function calcWithholding(amount: number, period: string = currentPeriod(), kind: "goods" | "services" = "goods"): number {
  const r = withholdingRule(period);
  const limit = kind === "goods" ? r.goodsThreshold : r.servicesThreshold;
  return amount > limit ? round2(amount * r.rate) : 0;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
