import type { Client, DisplayStatus, Invoice } from "@/lib/types";
import { computeInvoiceTotals, sumPayments } from "./calc";
import { getDisplayStatus } from "./status";

/** An invoice enriched with everything list and dashboard views need. */
export interface InvoiceSummary {
  invoice: Invoice;
  displayStatus: DisplayStatus;
  total: number;
  paid: number;
  outstanding: number;
}

export function summarize(invoice: Invoice, today: string): InvoiceSummary {
  const { total } = computeInvoiceTotals(invoice.items, invoice.discount);
  const paid = sumPayments(invoice.payments);
  const displayStatus = getDisplayStatus(invoice, today);
  const counts = displayStatus === "sent" || displayStatus === "overdue";
  return {
    invoice,
    displayStatus,
    total,
    paid,
    outstanding: counts ? Math.max(0, total - paid) : 0,
  };
}

export interface DashboardStats {
  invoiceCount: number;
  billed: number;
  paid: number;
  outstanding: number;
  overdue: number;
  overdueCount: number;
  countByStatus: Record<DisplayStatus, number>;
}

/**
 * KPI definitions:
 *  - billed:      sum of totals of issued invoices (sent, overdue, paid); drafts and cancelled excluded
 *  - paid:        sum of payments received on issued invoices
 *  - outstanding: remaining balance on sent + overdue invoices
 */
export function computeDashboardStats(summaries: InvoiceSummary[]): DashboardStats {
  const countByStatus: Record<DisplayStatus, number> = {
    draft: 0,
    sent: 0,
    paid: 0,
    overdue: 0,
    cancelled: 0,
  };
  let billed = 0;
  let paid = 0;
  let outstanding = 0;
  let overdue = 0;

  for (const s of summaries) {
    countByStatus[s.displayStatus] += 1;
    if (s.displayStatus === "draft" || s.displayStatus === "cancelled") continue;
    billed += s.total;
    paid += Math.min(s.paid, s.total);
    outstanding += s.outstanding;
    if (s.displayStatus === "overdue") overdue += s.outstanding;
  }

  return {
    invoiceCount: summaries.length,
    billed,
    paid,
    outstanding,
    overdue,
    overdueCount: countByStatus.overdue,
    countByStatus,
  };
}

export interface MonthlyPoint {
  key: string; // YYYY-MM
  label: string;
  billed: number;
  collected: number;
}

const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

export function computeMonthlySeries(
  summaries: InvoiceSummary[],
  today: string,
  months = 6,
): MonthlyPoint[] {
  const [y, m] = today.split("-").map(Number);
  const points: MonthlyPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(y!, m! - 1 - i, 1));
    const key = d.toISOString().slice(0, 7);
    points.push({ key, label: monthLabel.format(d).replace(".", ""), billed: 0, collected: 0 });
  }
  const index = new Map(points.map((p) => [p.key, p]));
  for (const s of summaries) {
    if (s.displayStatus === "draft" || s.displayStatus === "cancelled") continue;
    const billedPoint = index.get(s.invoice.issueDate.slice(0, 7));
    if (billedPoint) billedPoint.billed += s.total;
    for (const p of s.invoice.payments) {
      const point = index.get(p.paidOn.slice(0, 7));
      if (point) point.collected += p.amount;
    }
  }
  return points;
}

export function computeMonthlySeriesForRange(
  summaries: InvoiceSummary[],
  from: string,
  to: string,
  today: string,
): MonthlyPoint[] {
  const endRef = to || today;
  if (!from) {
    return computeMonthlySeries(summaries, endRef, 6);
  }
  const [sy, sm] = from.split("-").map(Number);
  const [ey, em] = endRef.split("-").map(Number);
  const rawMonths = (ey! - sy!) * 12 + (em! - sm!) + 1;
  const count = Math.max(1, Math.min(12, rawMonths));
  return computeMonthlySeries(summaries, endRef, count);
}

export interface ClientBalance {
  client: Client;
  billed: number;
  outstanding: number;
  invoiceCount: number;
}

export function computeClientBalances(
  clients: Client[],
  summaries: InvoiceSummary[],
): ClientBalance[] {
  return clients.map((client) => {
    const own = summaries.filter((s) => s.invoice.clientId === client.id);
    const issued = own.filter((s) => s.displayStatus !== "draft" && s.displayStatus !== "cancelled");
    return {
      client,
      invoiceCount: own.length,
      billed: issued.reduce((a, s) => a + s.total, 0),
      outstanding: issued.reduce((a, s) => a + s.outstanding, 0),
    };
  });
}
