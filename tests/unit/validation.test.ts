import { describe, expect, it } from "vitest";
import { formatInvoiceNumber, nextSequence } from "@/lib/invoice/numbering";
import { invoiceFormSchema } from "@/lib/validation/schemas";

describe("invoice numbering", () => {
  it("pads the sequence", () => {
    expect(formatInvoiceNumber("FAC", 2026, 13)).toBe("FAC-2026-0013");
  });
  it("finds the next sequence for the year only", () => {
    expect(nextSequence(["FAC-2026-0001", "FAC-2026-0012", "FAC-2025-0099", "BROUILLON"], "FAC", 2026)).toBe(13);
    expect(nextSequence([], "FAC", 2027)).toBe(1);
  });
});

describe("invoiceFormSchema", () => {
  const valid = {
    clientId: "c_1",
    issueDate: "2026-12-15",
    dueDate: "2027-01-14",
    items: [{ description: "Site web", quantity: 1, unitPrice: 500_000, taxRate: 18 }],
    hasDiscount: false,
    discountType: "percent" as const,
    discountValue: 0,
    notes: "",
  };

  it("accepts a valid invoice", () => {
    expect(invoiceFormSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects a due date before the issue date", () => {
    const r = invoiceFormSchema.safeParse({ ...valid, dueDate: "2026-12-01" });
    expect(r.success).toBe(false);
  });
  it("rejects non-integer FCFA prices and empty lines", () => {
    expect(invoiceFormSchema.safeParse({ ...valid, items: [{ ...valid.items[0], unitPrice: 10.5 }] }).success).toBe(false);
    expect(invoiceFormSchema.safeParse({ ...valid, items: [] }).success).toBe(false);
  });
  it("rejects percent discounts above 100", () => {
    const r = invoiceFormSchema.safeParse({ ...valid, hasDiscount: true, discountValue: 120 });
    expect(r.success).toBe(false);
  });
  it("rejects NaN quantities from empty inputs", () => {
    const r = invoiceFormSchema.safeParse({ ...valid, items: [{ ...valid.items[0], quantity: Number.NaN }] });
    expect(r.success).toBe(false);
  });
});
