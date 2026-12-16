/**
 * Invoice calculation engine — the single source of truth for every amount
 * displayed in the form preview, persisted by server actions and printed on PDFs.
 *
 * Rules (integer FCFA, half-up rounding):
 *   lineTotal  = round(quantity × unitPrice)
 *   subtotal   = Σ lineTotal
 *   discount   = percent ? round(subtotal × pct) : min(amount, subtotal)
 *                allocated to lines pro rata (largest remainder, sums exactly)
 *   tax        = Σ round((lineTotal − lineDiscount) × taxRate)
 *   total      = subtotal − discount + tax
 *
 * Integer arithmetic is used everywhere to avoid floating point drift:
 * quantities are scaled ×100 and tax rates ×100 before multiplying.
 */
import type { Discount, InvoiceItem } from "@/lib/types";

export const DEFAULT_TAX_RATE = 18;

type CalcItem = Pick<InvoiceItem, "quantity" | "unitPrice" | "taxRate">;

export interface LineResult {
  lineTotal: number;
  discount: number;
  taxableBase: number;
  tax: number;
}

export interface InvoiceTotals {
  lines: LineResult[];
  subtotal: number;
  discount: number;
  taxableBase: number;
  tax: number;
  total: number;
  /** Tax grouped by rate, for the "TVA 18 %" lines on the document. */
  taxByRate: { rate: number; base: number; tax: number }[];
}

/** Half-up rounding of a non-negative ratio numerator / denominator of integers. */
function divRound(numerator: number, denominator: number): number {
  return Math.floor((numerator * 2 + denominator) / (denominator * 2));
}

function safeNonNegative(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function computeLineTotal(quantity: number, unitPrice: number): number {
  const qtyCents = Math.round(safeNonNegative(quantity) * 100);
  const price = Math.round(safeNonNegative(unitPrice));
  return divRound(qtyCents * price, 100);
}

export function computeTax(base: number, ratePercent: number): number {
  const rateBp = Math.round(safeNonNegative(ratePercent) * 100); // basis points ×100
  return divRound(Math.round(safeNonNegative(base)) * rateBp, 10_000);
}

export function computeDiscountAmount(subtotal: number, discount: Discount): number {
  if (!discount || subtotal <= 0) return 0;
  const value = safeNonNegative(discount.value);
  if (discount.type === "percent") {
    return Math.min(subtotal, computeTax(subtotal, Math.min(value, 100)));
  }
  return Math.min(subtotal, Math.round(value));
}

/** Splits `amount` across `weights` pro rata; the parts always sum to `amount`. */
export function allocate(amount: number, weights: number[]): number[] {
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  if (amount <= 0 || totalWeight <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (amount * w) / totalWeight);
  const parts = raw.map(Math.floor);
  let remainder = amount - parts.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of order) {
    if (remainder <= 0) break;
    parts[i]! += 1;
    remainder -= 1;
  }
  return parts;
}

export function computeInvoiceTotals(items: CalcItem[], discount: Discount = null): InvoiceTotals {
  const lineTotals = items.map((it) => computeLineTotal(it.quantity, it.unitPrice));
  const subtotal = lineTotals.reduce((a, b) => a + b, 0);
  const discountAmount = computeDiscountAmount(subtotal, discount);
  const lineDiscounts = allocate(discountAmount, lineTotals);

  const lines: LineResult[] = items.map((it, i) => {
    const taxableBase = lineTotals[i]! - lineDiscounts[i]!;
    return {
      lineTotal: lineTotals[i]!,
      discount: lineDiscounts[i]!,
      taxableBase,
      tax: computeTax(taxableBase, it.taxRate),
    };
  });

  const byRate = new Map<number, { base: number; tax: number }>();
  items.forEach((it, i) => {
    const rate = safeNonNegative(it.taxRate);
    const entry = byRate.get(rate) ?? { base: 0, tax: 0 };
    entry.base += lines[i]!.taxableBase;
    entry.tax += lines[i]!.tax;
    byRate.set(rate, entry);
  });

  const tax = lines.reduce((a, l) => a + l.tax, 0);
  const taxableBase = subtotal - discountAmount;

  return {
    lines,
    subtotal,
    discount: discountAmount,
    taxableBase,
    tax,
    total: taxableBase + tax,
    taxByRate: [...byRate.entries()]
      .filter(([rate]) => rate > 0)
      .sort(([a], [b]) => b - a)
      .map(([rate, v]) => ({ rate, ...v })),
  };
}

export function sumPayments(payments: { amount: number }[]): number {
  return payments.reduce((a, p) => a + Math.round(safeNonNegative(p.amount)), 0);
}
