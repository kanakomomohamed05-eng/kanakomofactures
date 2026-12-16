import "server-only";
import { formatInvoiceNumber, nextSequence } from "@/lib/invoice/numbering";
import { summarize } from "@/lib/invoice/stats";
import { todayISO } from "@/lib/format";
import { getOrganization, listClients, listInvoices } from "./index";

/** Loads everything list/dashboard views need, with derived statuses and amounts. */
export async function loadInvoiceSummaries() {
  const today = todayISO();
  const [invoices, clients] = await Promise.all([listInvoices(), listClients()]);
  const clientById = new Map(clients.map((c) => [c.id, c]));
  const summaries = invoices.map((i) => ({ ...summarize(i, today), client: clientById.get(i.clientId) ?? null }));
  return { today, summaries, clients };
}

export async function getProvisionalNumber() {
  const [org, invoices] = await Promise.all([getOrganization(), listInvoices()]);
  const year = Number(todayISO().slice(0, 4));
  return formatInvoiceNumber(
    org.invoicePrefix,
    year,
    nextSequence(invoices.filter((i) => i.status !== "draft").map((i) => i.number), org.invoicePrefix, year),
  );
}
