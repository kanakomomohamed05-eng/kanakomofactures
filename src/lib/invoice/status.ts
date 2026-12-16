import type { DisplayStatus, Invoice, InvoiceStatus } from "@/lib/types";
import { computeInvoiceTotals, sumPayments } from "./calc";

/** Allowed manual transitions. "paid" is also reached automatically when fully paid. */
const TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  draft: ["sent", "cancelled"],
  sent: ["paid", "cancelled"],
  paid: [],
  cancelled: [],
};

export function canTransition(from: InvoiceStatus, to: InvoiceStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function isEditable(status: InvoiceStatus): boolean {
  return status === "draft";
}

type StatusInput = Pick<Invoice, "status" | "dueDate" | "items" | "discount" | "payments">;

export function getDisplayStatus(invoice: StatusInput, today: string): DisplayStatus {
  if (invoice.status !== "sent") return invoice.status;
  const { total } = computeInvoiceTotals(invoice.items, invoice.discount);
  const outstanding = total - sumPayments(invoice.payments);
  if (outstanding > 0 && invoice.dueDate < today) return "overdue";
  return "sent";
}

export const STATUS_LABELS: Record<DisplayStatus, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  paid: "Payée",
  overdue: "En retard",
  cancelled: "Annulée",
};
