import { describe, expect, it } from "vitest";
import {
  allocate,
  computeDiscountAmount,
  computeInvoiceTotals,
  computeLineTotal,
  computeTax,
  sumPayments,
} from "@/lib/invoice/calc";

describe("computeLineTotal", () => {
  it("multiplies quantity by unit price", () => {
    expect(computeLineTotal(3, 25_000)).toBe(75_000);
  });
  it("handles decimal quantities without float drift", () => {
    expect(computeLineTotal(1.15, 1000)).toBe(1150);
    expect(computeLineTotal(0.1, 3)).toBe(0); // 0.3 -> 0
    expect(computeLineTotal(2.5, 333)).toBe(833); // 832.5 rounds half up
  });
  it("treats negative or invalid input as zero", () => {
    expect(computeLineTotal(-2, 1000)).toBe(0);
    expect(computeLineTotal(Number.NaN, 1000)).toBe(0);
  });
});

describe("computeTax", () => {
  it("applies 18% VAT", () => {
    expect(computeTax(100_000, 18)).toBe(18_000);
  });
  it("rounds half up to the nearest FCFA", () => {
    expect(computeTax(25, 18)).toBe(5); // 4.5 -> 5
    expect(computeTax(24, 18)).toBe(4); // 4.32 -> 4
  });
  it("supports fractional rates", () => {
    expect(computeTax(10_000, 2.5)).toBe(250);
  });
});

describe("computeDiscountAmount", () => {
  it("computes percent discount", () => {
    expect(computeDiscountAmount(200_000, { type: "percent", value: 10 })).toBe(20_000);
  });
  it("caps discounts at the subtotal", () => {
    expect(computeDiscountAmount(5_000, { type: "amount", value: 9_000 })).toBe(5_000);
    expect(computeDiscountAmount(5_000, { type: "percent", value: 150 })).toBe(5_000);
  });
  it("returns 0 without a discount", () => {
    expect(computeDiscountAmount(5_000, null)).toBe(0);
  });
});

describe("allocate", () => {
  it("always sums exactly to the amount", () => {
    const parts = allocate(100, [1, 1, 1]);
    expect(parts.reduce((a, b) => a + b, 0)).toBe(100);
    expect(parts).toEqual([34, 33, 33]);
  });
  it("returns zeros when nothing to allocate", () => {
    expect(allocate(0, [10, 20])).toEqual([0, 0]);
    expect(allocate(10, [0, 0])).toEqual([0, 0]);
  });
});

describe("computeInvoiceTotals", () => {
  it("computes a standard invoice with 18% VAT", () => {
    const t = computeInvoiceTotals([
      { quantity: 2, unitPrice: 150_000, taxRate: 18 },
      { quantity: 1, unitPrice: 50_000, taxRate: 18 },
    ]);
    expect(t.subtotal).toBe(350_000);
    expect(t.discount).toBe(0);
    expect(t.tax).toBe(63_000);
    expect(t.total).toBe(413_000);
    expect(t.taxByRate).toEqual([{ rate: 18, base: 350_000, tax: 63_000 }]);
  });

  it("applies the discount before VAT", () => {
    const t = computeInvoiceTotals([{ quantity: 1, unitPrice: 100_000, taxRate: 18 }], {
      type: "percent",
      value: 10,
    });
    expect(t.discount).toBe(10_000);
    expect(t.taxableBase).toBe(90_000);
    expect(t.tax).toBe(16_200);
    expect(t.total).toBe(106_200);
  });

  it("handles mixed rates including exempt lines", () => {
    const t = computeInvoiceTotals([
      { quantity: 1, unitPrice: 100_000, taxRate: 18 },
      { quantity: 1, unitPrice: 40_000, taxRate: 0 },
    ]);
    expect(t.tax).toBe(18_000);
    expect(t.total).toBe(158_000);
    expect(t.taxByRate).toEqual([{ rate: 18, base: 100_000, tax: 18_000 }]);
  });

  it("keeps total = subtotal - discount + tax for awkward numbers", () => {
    const t = computeInvoiceTotals(
      [
        { quantity: 3, unitPrice: 3_333, taxRate: 18 },
        { quantity: 7, unitPrice: 1_427, taxRate: 18 },
        { quantity: 1.5, unitPrice: 9_999, taxRate: 0 },
      ],
      { type: "amount", value: 1_001 },
    );
    expect(t.lines.reduce((a, l) => a + l.discount, 0)).toBe(1_001);
    expect(t.total).toBe(t.subtotal - t.discount + t.tax);
    expect(Number.isInteger(t.total)).toBe(true);
  });

  it("returns zeros for an empty invoice", () => {
    const t = computeInvoiceTotals([]);
    expect(t).toMatchObject({ subtotal: 0, discount: 0, tax: 0, total: 0 });
  });
});

describe("sumPayments", () => {
  it("sums payments", () => {
    expect(sumPayments([{ amount: 1_000 }, { amount: 2_500 }])).toBe(3_500);
  });
});
