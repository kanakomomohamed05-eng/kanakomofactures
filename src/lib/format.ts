/**
 * Formatting helpers. All amounts are integer FCFA (XOF/XAF have no minor unit).
 * Separators use regular no-break spaces so output is stable across runtimes.
 */

const NBSP = "\u00A0";
const numberFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const qtyFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

function normalizeSpaces(s: string): string {
  return s.replace(/[\u202F\u00A0\s]/g, NBSP);
}

export function formatNumber(n: number): string {
  return normalizeSpaces(numberFormatter.format(Math.round(n)));
}

export function formatQuantity(n: number): string {
  return normalizeSpaces(qtyFormatter.format(n));
}

/** 1250000 -> "1 250 000 FCFA" */
export function formatFCFA(amount: number): string {
  return `${formatNumber(amount)}${NBSP}FCFA`;
}

/** Compact form for KPI cards: 1250000 -> "1,25 M FCFA" */
export function formatFCFACompact(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) return `${trim(amount / 1_000_000_000)}${NBSP}Md${NBSP}FCFA`;
  if (abs >= 1_000_000) return `${trim(amount / 1_000_000)}${NBSP}M${NBSP}FCFA`;
  return formatFCFA(amount);
}

function trim(n: number): string {
  return normalizeSpaces(new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n));
}

/** Parses an ISO date (YYYY-MM-DD) as a calendar date, independent of timezone. */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!));
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toISODate(d);
}

/** Difference in whole days: b - a */
export function diffDays(a: string, b: string): number {
  return Math.round((parseISODate(b).getTime() - parseISODate(a).getTime()) / 86_400_000);
}

const longDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-01-08" -> "8 janvier 2026" */
export function formatDate(iso: string): string {
  return longDate.format(parseISODate(iso));
}

/** "2026-01-08" -> "08 janv. 2026" */
export function formatDateShort(iso: string): string {
  return shortDate.format(parseISODate(iso));
}

/** Today as an ISO calendar date in the given IANA timezone (default: Dakar/UTC). */
export function todayISO(timeZone = "Africa/Dakar"): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
}
