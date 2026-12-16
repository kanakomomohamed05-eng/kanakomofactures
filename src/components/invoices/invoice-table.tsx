import Link from "next/link";
import { cn } from "@/lib/utils";
import { Avatar, StatusBadge } from "@/components/ui/badge";
import { InvoiceRowMenu } from "@/components/invoices/invoice-row-menu";
import { formatDateShort, formatFCFA } from "@/lib/format";
import { DOCUMENT_TYPE_SHORT_LABELS } from "@/lib/labels";
import type { Client, DisplayStatus, Invoice } from "@/lib/types";

export interface InvoiceRow {
  invoice: Invoice;
  client: Client | null;
  displayStatus: DisplayStatus;
  total: number;
  outstanding: number;
}

export function InvoiceTable({ rows, compact = false }: { rows: InvoiceRow[]; compact?: boolean }) {
  return (
    <>
      {/* Mobile card list */}
      <ul className="divide-y divide-gray-100 md:hidden">
        {rows.map(({ invoice, client, displayStatus, total, outstanding }) => {
          const label = invoice.status === "draft" ? "Brouillon" : invoice.number;
          return (
            <li key={invoice.id} className="px-4 py-3.5">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/invoices/${invoice.id}`} className="flex min-w-0 flex-1 items-center gap-2.5">
                  <Avatar name={client?.name ?? "?"} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {client?.name ?? "Client supprimé"}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {invoice.documentType && invoice.documentType !== "invoice" && (
                        <span className="mr-1.5 inline-block rounded border border-line bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-700">
                          {DOCUMENT_TYPE_SHORT_LABELS[invoice.documentType]}
                        </span>
                      )}
                      {invoice.status === "draft" ? <span className="italic">Brouillon</span> : invoice.number} · Éch.{" "}
                      <span className={cn(displayStatus === "overdue" && "font-medium text-red-600")}>
                        {formatDateShort(invoice.dueDate)}
                      </span>
                    </p>
                  </div>
                </Link>
                <div className="flex shrink-0 items-center gap-1.5">
                  <StatusBadge status={displayStatus} />
                  <InvoiceRowMenu
                    invoiceId={invoice.id}
                    invoiceNumber={label}
                    rawStatus={invoice.status}
                    displayStatus={displayStatus}
                  />
                </div>
              </div>
              <Link
                href={`/invoices/${invoice.id}`}
                className="mt-2.5 flex items-baseline justify-between pl-[38px] text-sm tabular"
              >
                <span className="font-semibold text-neutral-900">{formatFCFA(total)}</span>
                {!compact && outstanding > 0 && (
                  <span className="text-xs text-amber-700">Reste {formatFCFA(outstanding)}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[680px] text-sm tabular">
          <thead>
            <tr className="border-b border-line text-left text-xs font-medium text-neutral-500">
              <th className="px-5 py-3 font-medium">Facture</th>
              <th className="px-3 py-3 font-medium">Client</th>
              {!compact && <th className="px-3 py-3 font-medium">Émise le</th>}
              <th className="px-3 py-3 font-medium">Échéance</th>
              <th className="px-3 py-3 text-right font-medium">Montant</th>
              {!compact && <th className="px-3 py-3 text-right font-medium">Reste dû</th>}
              <th className="px-3 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 text-right font-medium">Options</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ invoice, client, displayStatus, total, outstanding }) => {
              const label = invoice.status === "draft" ? "Brouillon" : invoice.number;
              return (
                <tr key={invoice.id} className="border-b border-gray-100 last:border-0 hover:bg-neutral-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="font-medium text-neutral-900 hover:underline"
                      >
                        {invoice.status === "draft" ? (
                          <span className="italic text-neutral-500">Brouillon</span>
                        ) : (
                          invoice.number
                        )}
                      </Link>
                      {invoice.documentType && invoice.documentType !== "invoice" && (
                        <span className="shrink-0 rounded border border-line bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600">
                          {DOCUMENT_TYPE_SHORT_LABELS[invoice.documentType]}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <Link href={`/invoices/${invoice.id}`} className="flex items-center gap-2.5">
                      <Avatar name={client?.name ?? "?"} size="sm" />
                      <span className="truncate text-neutral-800 hover:text-neutral-900">
                        {client?.name ?? "Client supprimé"}
                      </span>
                    </Link>
                  </td>
                  {!compact && <td className="px-3 py-3.5 text-neutral-600">{formatDateShort(invoice.issueDate)}</td>}
                  <td
                    className={cn(
                      "px-3 py-3.5",
                      displayStatus === "overdue" ? "font-medium text-red-600" : "text-neutral-600",
                    )}
                  >
                    {formatDateShort(invoice.dueDate)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-right font-medium text-neutral-900">
                    {formatFCFA(total)}
                  </td>
                  {!compact && (
                    <td className="whitespace-nowrap px-3 py-3.5 text-right text-neutral-600">
                      {outstanding > 0 ? formatFCFA(outstanding) : "—"}
                    </td>
                  )}
                  <td className="px-3 py-3.5">
                    <StatusBadge status={displayStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <InvoiceRowMenu
                      invoiceId={invoice.id}
                      invoiceNumber={label}
                      rawStatus={invoice.status}
                      displayStatus={displayStatus}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
