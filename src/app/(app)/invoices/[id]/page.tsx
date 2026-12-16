import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { AutoPrint } from "@/components/invoices/auto-print";
import { InvoicePreview } from "@/components/invoices/invoice-preview";
import { InvoiceActions } from "@/components/invoices/invoice-actions";
import { PaymentMethodIcon } from "@/components/payments/payment-icons";
import { DOCUMENT_TYPE_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { getClient, getInvoice, getOrganization } from "@/lib/data";
import { summarize } from "@/lib/invoice/stats";
import { diffDays, formatDateShort, formatFCFA, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const invoice = await getInvoice(params.id);
  return { title: invoice ? (invoice.status === "draft" ? "Brouillon" : invoice.number) : "Facture introuvable" };
}

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams?: { print?: string };
}) {
  const invoice = await getInvoice(params.id);
  if (!invoice) notFound();
  const [organization, client] = await Promise.all([getOrganization(), getClient(invoice.clientId)]);
  const today = todayISO();
  const { displayStatus, total, paid, outstanding } = summarize(invoice, today);
  const progress = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  const title = invoice.status === "draft" ? "Brouillon" : invoice.number;

  const timeline = [
    { date: invoice.createdAt, label: "Facture créée" },
    ...(invoice.sentAt ? [{ date: invoice.sentAt, label: "Facture envoyée" }] : []),
    ...invoice.payments.map((p) => ({
      date: p.paidOn,
      label: `Paiement de ${formatFCFA(p.amount)} reçu (${PAYMENT_METHOD_LABELS[p.method]})`,
    })),
    ...(invoice.status === "cancelled" ? [{ date: invoice.sentAt ?? invoice.createdAt, label: "Facture annulée" }] : []),
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="px-4 py-6 sm:px-8">
      {searchParams?.print === "1" && <AutoPrint invoiceId={invoice.id} invoiceNumber={title} />}
      <div className="no-print">
        <nav aria-label="Fil d'Ariane" className="mb-4 flex items-center gap-1.5 text-sm text-gray-500">
          <Link href="/invoices" className="hover:text-gray-900">
            Factures
          </Link>
          <ChevronRight className="size-4" />
          <span className="font-medium text-gray-900">{title}</span>
        </nav>
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{title}</h1>
              {invoice.documentType && invoice.documentType !== "invoice" && (
                <span className="rounded-full border border-line bg-neutral-100 px-2.5 py-1 text-xs font-medium leading-none text-neutral-700">
                  {DOCUMENT_TYPE_LABELS[invoice.documentType]}
                </span>
              )}
              <StatusBadge status={displayStatus} />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              {client?.name} · {formatFCFA(total)} ·{" "}
              {displayStatus === "overdue" ? (
                <span className="font-medium text-red-600">
                  en retard de {diffDays(invoice.dueDate, today)} jour{diffDays(invoice.dueDate, today) > 1 ? "s" : ""}
                </span>
              ) : (
                `échéance le ${formatDateShort(invoice.dueDate)}`
              )}
            </p>
          </div>
          <InvoiceActions
            invoiceId={invoice.id}
            invoiceNumber={title}
            rawStatus={invoice.status}
            status={displayStatus}
            outstanding={outstanding}
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl bg-gray-50/70 px-3 py-8 sm:px-8 print:bg-white print:p-0">
          <InvoicePreview
            organization={organization}
            client={client}
            data={{
              invoiceId: invoice.id,
              documentType: invoice.documentType ?? "invoice",
              number: invoice.status === "draft" ? "Brouillon" : invoice.number,
              issueDate: invoice.issueDate,
              dueDate: invoice.dueDate,
              items: invoice.items,
              discount: invoice.discount,
              notes: invoice.notes,
            }}
          />
        </div>

        <aside className="no-print space-y-4">
          <Card className="p-5">
            <p className="text-sm font-medium text-gray-500">Reste à encaisser</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 tabular">{formatFCFA(outstanding)}</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className={cn("h-full rounded-full", progress === 100 ? "bg-emerald-600" : "bg-neutral-900")}
                style={{ width: `${progress}%` }}
              />
            </div>
            <dl className="mt-4 space-y-2 text-sm tabular">
              <div className="flex justify-between">
                <dt className="text-gray-500">Total TTC</dt>
                <dd className="font-medium text-gray-900">{formatFCFA(total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Déjà payé</dt>
                <dd className="font-medium text-emerald-700">{formatFCFA(paid)}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader title="Paiements" description={`${invoice.payments.length} enregistré${invoice.payments.length > 1 ? "s" : ""}`} />
            {invoice.payments.length === 0 ? (
              <p className="px-5 pb-5 pt-3 text-sm text-gray-500">Aucun paiement reçu pour le moment.</p>
            ) : (
              <ul className="divide-y divide-gray-100 px-5 pb-2 pt-2">
                {invoice.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <PaymentMethodIcon method={p.method} size="md" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-gray-900">{PAYMENT_METHOD_LABELS[p.method]}</span>
                        <span className="block truncate text-xs text-gray-500">
                          {formatDateShort(p.paidOn)}
                          {p.reference && ` · ${p.reference}`}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold text-gray-900 tabular">{formatFCFA(p.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader title="Historique" />
            <ol className="relative space-y-4 px-5 pb-5 pt-4">
              {timeline.map((e, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-neutral-900 ring-4 ring-neutral-100" />
                  <span>
                    <span className="block text-gray-800">{e.label}</span>
                    <span className="block text-xs text-gray-500">{formatDateShort(e.date)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
    </div>
  );
}
