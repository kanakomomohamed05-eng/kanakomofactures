import { computeInvoiceTotals } from "@/lib/invoice/calc";
import { formatDate, formatFCFA, formatQuantity } from "@/lib/format";
import { ALL_ONLINE_CHANNELS, DOCUMENT_TYPE_HEADINGS } from "@/lib/labels";
import { PaymentMethodIcon } from "@/components/payments/payment-icons";
import type { Client, Discount, DocumentType, InvoiceItem, OnlinePaymentChannel, Organization } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

export interface InvoiceDocumentData {
  invoiceId?: string;
  documentType?: DocumentType;
  number: string;
  issueDate: string;
  dueDate: string;
  items: Pick<InvoiceItem, "description" | "quantity" | "unitPrice" | "taxRate">[];
  discount: Discount;
  notes: string;
}

/**
 * The printable invoice (A4 proportions). Pure and hook-free so it renders
 * identically in the live preview (client), the detail page (server) and print.
 */
export function InvoiceDocument({
  organization: org,
  client,
  data,
  className,
}: {
  organization: Organization;
  client: Client | null;
  data: InvoiceDocumentData;
  className?: string;
}) {
  const totals = computeInvoiceTotals(data.items, data.discount);
  const visibleItems = data.items.filter((i) => i.description.trim() || i.unitPrice > 0);
  const pd = org.paymentDetails;
  const agg = pd.aggregator;
  const onlineEnabled = agg?.enabled !== false;
  const onlineChannels: OnlinePaymentChannel[] =
    agg?.channels && agg.channels.length > 0 ? agg.channels : ALL_ONLINE_CHANNELS;
  const hasPaymentMethods = Boolean(pd.wave || pd.orangeMoney || pd.moovMoney || pd.mtnMomo || pd.iban || onlineEnabled);
  const docType: DocumentType = data.documentType ?? "invoice";
  const heading = DOCUMENT_TYPE_HEADINGS[docType];
  const issuerLabel = docType === "receipt" ? "Émis par :" : "Émise par :";
  const recipientLabel =
    docType === "receipt" ? "Reçu de :" : docType === "proforma" ? "Adressée à :" : "Facturée à :";
  const issueDateLabel = docType === "receipt" ? "Date du reçu :" : "Date d'émission :";
  const dueDateLabel =
    docType === "receipt"
      ? "Date de règlement :"
      : docType === "proforma"
        ? "Valable jusqu'au :"
        : "Date d'échéance :";

  return (
    <article
      className={cn(
        "print-area mx-auto w-full max-w-[640px] rounded-lg border border-line bg-white px-4 py-6 text-[12px] leading-relaxed text-neutral-700 sm:px-10 sm:py-9",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-wide text-neutral-900 sm:text-2xl">{heading}</h2>
          <p className="mt-1 text-neutral-500">
            N°{" "}
            <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-medium text-neutral-900">
              {data.number || "—"}
            </span>
          </p>
        </div>
        {org.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={org.logoUrl} alt={org.name} className="size-12 shrink-0 rounded-full border border-line object-cover sm:size-14" />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white sm:size-14 sm:text-base">
            {initials(org.name)}
          </span>
        )}
      </header>

      <section className="grid grid-cols-1 gap-5 py-6 sm:grid-cols-2 sm:gap-6">
        <div className="min-w-0 break-words">
          <p className="text-neutral-500">{issuerLabel}</p>
          <p className="mt-0.5 font-semibold text-neutral-900">{org.legalName || org.name}</p>
          <p>{org.email}</p>
          <p>{org.phone}</p>
          <p>
            {[org.address, org.city, org.country].filter(Boolean).join(", ")}
          </p>
          {org.taxId && <p className="text-neutral-500">{org.taxId}</p>}
          {org.rccm && <p className="text-neutral-500">RCCM {org.rccm}</p>}
        </div>
        <div className="min-w-0 break-words">
          <p className="text-neutral-500">{recipientLabel}</p>
          {client ? (
            <>
              <p className="mt-0.5 font-semibold text-neutral-900">{client.name}</p>
              {client.email && <p>{client.email}</p>}
              {client.phone && <p>{client.phone}</p>}
              <p>
                {client.address}
                {client.city && `, ${client.city}`}
              </p>
              {client.taxId && <p className="text-neutral-500">{client.taxId}</p>}
            </>
          ) : (
            <p className="mt-0.5 italic text-neutral-400">Sélectionnez un client</p>
          )}
        </div>
        <div>
          <p className="text-neutral-500">{issueDateLabel}</p>
          <p className="mt-0.5 font-semibold text-neutral-900">{data.issueDate ? formatDate(data.issueDate) : "—"}</p>
        </div>
        <div>
          <p className="text-neutral-500">{dueDateLabel}</p>
          <p className="mt-0.5 font-semibold text-neutral-900">{data.dueDate ? formatDate(data.dueDate) : "—"}</p>
        </div>
      </section>

      <section>
        <p className="mb-2 text-neutral-500">Articles / Prestations :</p>
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[440px] tabular">
            <thead>
              <tr className="bg-neutral-50 text-left text-[11px] text-neutral-500">
                <th className="rounded-l-md px-3 py-2 font-medium">Désignation</th>
                <th className="px-2 py-2 text-right font-medium">Qté</th>
                <th className="px-2 py-2 text-right font-medium">P.U.</th>
                <th className="px-2 py-2 text-right font-medium">TVA</th>
                <th className="rounded-r-md px-3 py-2 text-right font-medium">Montant HT</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center italic text-neutral-400">
                    Aucun article pour le moment
                  </td>
                </tr>
              ) : (
                data.items.map((item, i) =>
                  item.description.trim() || item.unitPrice > 0 ? (
                    <tr key={i} className="border-b border-gray-100 last:border-0">
                      <td className="px-3 py-2.5 text-neutral-900">{item.description || "—"}</td>
                      <td className="px-2 py-2.5 text-right">{formatQuantity(item.quantity || 0)}</td>
                      <td className="whitespace-nowrap px-2 py-2.5 text-right">{formatFCFA(item.unitPrice || 0)}</td>
                      <td className="px-2 py-2.5 text-right">{item.taxRate || 0}%</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium text-neutral-900">
                        {formatFCFA(totals.lines[i]?.lineTotal ?? 0)}
                      </td>
                    </tr>
                  ) : null,
                )
              )}
            </tbody>
          </table>
        </div>

        {/* Dedicated spaced totals box — never collides with notes or footer on desktop or mobile */}
        <div className="mt-6 flex justify-end">
          <dl className="w-full space-y-2 rounded-lg border border-line bg-neutral-50/70 p-3.5 tabular sm:max-w-[300px]">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-neutral-600">Sous-total HT</dt>
              <dd className="whitespace-nowrap font-medium text-neutral-900">{formatFCFA(totals.subtotal)}</dd>
            </div>
            {totals.discount > 0 && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-neutral-600">
                  Remise
                  {data.discount?.type === "percent" && ` (${data.discount.value}%)`}
                </dt>
                <dd className="whitespace-nowrap font-medium text-neutral-900">−{formatFCFA(totals.discount)}</dd>
              </div>
            )}
            {totals.taxByRate.length === 0 ? (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-neutral-600">TVA</dt>
                <dd className="whitespace-nowrap font-medium text-neutral-900">{formatFCFA(0)}</dd>
              </div>
            ) : (
              totals.taxByRate.map((t) => (
                <div key={t.rate} className="flex items-center justify-between gap-4">
                  <dt className="text-neutral-600">TVA {t.rate}%</dt>
                  <dd className="whitespace-nowrap font-medium text-neutral-900">{formatFCFA(t.tax)}</dd>
                </div>
              ))
            )}
            <div className="flex items-center justify-between gap-4 border-t border-line pt-2.5 text-[13px]">
              <dt className="font-semibold text-neutral-900">Total TTC</dt>
              <dd className="whitespace-nowrap font-semibold text-neutral-900">{formatFCFA(totals.total)}</dd>
            </div>
          </dl>
        </div>
      </section>

      {data.notes && (
        <div className="mt-6 rounded-lg border border-line bg-white px-3.5 py-2.5 text-[11px] leading-relaxed text-neutral-600 break-words">
          <span className="font-medium text-neutral-800">Note : </span>
          {data.notes}
        </div>
      )}

      <footer className="mt-8 flex flex-col justify-between gap-4 border-t border-line pt-5 text-[11px] sm:flex-row sm:items-end sm:gap-6">
        <div className="min-w-0 space-y-1.5 break-words">
          {hasPaymentMethods && (
            <>
              <p className="font-semibold text-neutral-900">Modalités de paiement</p>
              {onlineEnabled && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {onlineChannels.map((ch) => (
                    <PaymentMethodIcon key={ch} method={ch} size="sm" />
                  ))}
                  {data.invoiceId && (
                    <a
                      href={`/pay/${data.invoiceId}`}
                      className="no-print ml-1 font-medium text-neutral-900 underline underline-offset-2 hover:text-neutral-600"
                    >
                      Payer en ligne →
                    </a>
                  )}
                </div>
              )}
              <div className="space-y-0.5">
                {pd.orangeMoney && <p className="text-neutral-500">Orange Money : {pd.orangeMoney}</p>}
                {pd.wave && <p className="text-neutral-500">Wave : {pd.wave}</p>}
                {pd.moovMoney && <p className="text-neutral-500">Moov Money : {pd.moovMoney}</p>}
                {pd.mtnMomo && <p className="text-neutral-500">MTN MoMo : {pd.mtnMomo}</p>}
                {pd.iban && (
                  <p className="text-neutral-500">
                    Virement{pd.bankName ? ` (${pd.bankName})` : ""} : {pd.iban}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
        <div className="shrink-0 text-left text-neutral-400 sm:text-right">
          {org.rccm && <p>RCCM {org.rccm}</p>}
          <p>Montants exprimés en francs CFA</p>
        </div>
      </footer>
    </article>
  );
}
