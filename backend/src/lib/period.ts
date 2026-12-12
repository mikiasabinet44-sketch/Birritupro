/**
 * Time windows picked in the app.
 *  - "all"                         every date
 *  - "YYYY-MM"                     one Gregorian calendar month
 *  - "YYYY-MM-DD..YYYY-MM-DD"      any exact window (used for Ethiopian-calendar months), both ends included
 * Returns null for text that is none of these.
 */
export type PeriodWindow = { from: string; to: string };

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export function parsePeriod(raw: string): PeriodWindow | "all" | null {
  if (raw === "all") return "all";
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(raw)) {
    const y = +raw.slice(0, 4), m = +raw.slice(5, 7);
    return { from: `${raw}-01`, to: new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10) };
  }
  const parts = raw.split("..");
  if (parts.length === 2 && isDate(parts[0]) && isDate(parts[1]) && parts[0] <= parts[1]) return { from: parts[0], to: parts[1] };
  return null;
}

/** The day after `iso` (YYYY-MM-DD). */
export function nextDay(iso: string): string {
  return new Date(Date.parse(iso) + 86400000).toISOString().slice(0, 10);
}
