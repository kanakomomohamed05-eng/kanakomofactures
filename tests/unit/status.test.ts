import { describe, expect, it } from "vitest";
import { canTransition, getDisplayStatus } from "@/lib/invoice/status";
import { computeDashboardStats, summarize } from "@/lib/invoice/stats";
import type { Invoice } from "@/lib/types";

const base: Invoice = {
  id: "i1",
  number: "FAC-2026-0001",
  clientId: "c1",
  status: "sent",
  issueDate: "2026-11-01",
  dueDate: "2026-12-01",
  currency: "XOF",
  items: [{ id: "l1", description: "Site web", quantity: 1, unitPrice: 100_000, taxRate: 18 }],
  discount: null,
  payments: [],
  notes: "",
  createdAt: "2026-11-01",
};

describe("getDisplayStatus", () => {
  it("marks unpaid sent invoices past due as overdue", () => {
    expect(getDisplayStatus(base, "2026-12-15")).toBe("overdue");
  });
  it("is not overdue on the due date itself", () => {
    expect(getDisplayStatus(base, "2026-12-01")).toBe("sent");
  });
  it("is not overdue once fully paid", () => {
    const paid = { ...base, payments: [{ id: "p", amount: 118_000, paidOn: "2026-12-10", method: "wave" as const }] };
    expect(getDisplayStatus(paid, "2026-12-15")).toBe("sent");
  });
  it("keeps drafts and cancelled as is", () => {
    expect(getDisplayStatus({ ...base, status: "draft" }, "2027-01-01")).toBe("draft");
    expect(getDisplayStatus({ ...base, status: "cancelled" }, "2027-01-01")).toBe("cancelled");
  });
});

describe("canTransition", () => {
  it("follows the invoice lifecycle", () => {
    expect(canTransition("draft", "sent")).toBe(true);
    expect(canTransition("sent", "paid")).toBe(true);
    expect(canTransition("paid", "draft")).toBe(false);
    expect(canTransition("cancelled", "sent")).toBe(false);
  });
});

describe("computeDashboardStats", () => {
  it("aggregates KPIs and excludes drafts and cancelled from amounts", () => {
    const today = "2026-12-15";
    const invoices: Invoice[] = [
      base, // overdue 118 000
      { ...base, id: "i2", status: "paid", payments: [{ id: "p", amount: 118_000, paidOn: "2026-11-20", method: "cash" }] },
      { ...base, id: "i3", dueDate: "2026-12-31", payments: [{ id: "p2", amount: 18_000, paidOn: "2026-12-02", method: "wave" }] },
      { ...base, id: "i4", status: "draft" },
      { ...base, id: "i5", status: "cancelled" },
    ];
    const stats = computeDashboardStats(invoices.map((i) => summarize(i, today)));
    expect(stats.invoiceCount).toBe(5);
    expect(stats.billed).toBe(354_000);
    expect(stats.paid).toBe(136_000);
    expect(stats.outstanding).toBe(218_000);
    expect(stats.overdue).toBe(118_000);
    expect(stats.overdueCount).toBe(1);
    expect(stats.countByStatus).toEqual({ draft: 1, sent: 1, paid: 1, overdue: 1, cancelled: 1 });
  });
});
