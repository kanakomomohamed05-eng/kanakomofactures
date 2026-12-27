import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/layout/logo";
import { PublicPayClient } from "@/components/payments/public-pay-client";
import { createClient } from "@/lib/supabase/server";
import { isProviderConfigured, resolveInvoiceCredentials } from "@/lib/payments";
import { formatDate, formatFCFA, formatQuantity } from "@/lib/format";
import { ALL_ONLINE_CHANNELS, DOCUMENT_TYPE_HEADINGS } from "@/lib/labels";
import type { AggregatorConfig, DocumentType, OnlinePaymentChannel } from "@/lib/types";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Paiement en ligne",
  robots: { index: false, follow: false },
};

interface PublicInvoiceData {
  invoice: {
    id: string;
    documentType: DocumentType;
    number: string;
    status: string;
    issueDate: string;
    dueDate: string;
    currency: string;
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    total: number;
    amountPaid: number;
    outstanding: number;
    notes: string;
  };
  organization: {
    id: string;
    name: string;
    legalName: string;
    email: string;
    phone: string;
    city: string;
    country: string;
    logoPath: string | null;
    updatedAt: string;
    paymentDetails?: {
      aggregator?: Partial<AggregatorConfig>;
    };
  };
  client: {
    name: string;
    email: string;
    phone: string;
    city: string;
    country: string;
  } | null;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    lineTotal: number;
  }[];
}

export default async function PublicPayPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: raw, error } = await supabase.rpc("get_public_invoice_for_payment", {
    p_invoice_id: params.id,
  });

  if (error || !raw) notFound();

  const data = raw as PublicInvoiceData;
  const { invoice, organization: org, client, items } = data;
  const heading = DOCUMENT_TYPE_HEADINGS[invoice.documentType ?? "invoice"];
  const agg = org.paymentDetails?.aggregator;
  const provider = agg?.provider === "cinetpay" ? "cinetpay" : "paydunya";
  const mode = agg?.mode === "live" ? "live" : "sandbox";
  const channels: OnlinePaymentChannel[] =
    Array.isArray(agg?.channels) && agg.channels.length > 0 ? agg.channels : ALL_ONLINE_CHANNELS;
  const credentials = await resolveInvoiceCredentials(invoice.id, supabase);
  const providerConfigured = isProviderConfigured(provider, credentials);

  let logoUrl: string | null = null;
  if (org.logoPath) {
    logoUrl = org.logoPath.startsWith("http")
      ? org.logoPath
      : `${supabase.storage.from("logos").getPublicUrl(org.logoPath).data.publicUrl}?v=${encodeURIComponent(org.updatedAt)}`;
  }

  return (
    <div className="min-h-dvh bg-canvas px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex items-center justify-between gap-4">
          <Link href="/" className="min-w-0">
            <Logo />
          </Link>
          <span className="truncate text-xs text-neutral-500">
            {heading} · {invoice.status === "draft" ? "Brouillon" : invoice.number}
          </span>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Invoice summary */}
          <Card className="min-w-0 p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">{heading}</p>
                <h1 className="mt-1 truncate text-xl font-semibold text-neutral-900">
                  {org.legalName || org.name}
                </h1>
                <p className="mt-0.5 truncate text-xs text-neutral-500">
                  {[org.city, org.country].filter(Boolean).join(", ")}
                </p>
              </div>
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={org.name}
                  className="size-12 shrink-0 rounded-full border border-line object-cover"
                />
              ) : (
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white">
                  {initials(org.name)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 border-b border-line py-4 text-xs">
              <div className="min-w-0">
                <p className="text-neutral-400">Client</p>
                <p className="mt-0.5 truncate font-medium text-neutral-900">{client?.name ?? "—"}</p>
                {client?.phone && <p className="truncate text-neutral-500">{client.phone}</p>}
              </div>
              <div className="min-w-0 text-right">
                <p className="text-neutral-400">Échéance</p>
                <p className="mt-0.5 font-medium text-neutral-900">{formatDate(invoice.dueDate)}</p>
                <p className="text-neutral-500">N° {invoice.status === "draft" ? "Brouillon" : invoice.number}</p>
              </div>
            </div>

            <div className="py-4">
              <p className="mb-2.5 text-xs font-medium text-neutral-500">Détail des articles</p>
              <ul className="divide-y divide-gray-100 text-sm">
                {items.map((item, idx) => (
                  <li key={idx} className="flex items-start justify-between gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-neutral-900">{item.description}</p>
                      <p className="text-xs text-neutral-500 tabular">
                        {formatQuantity(item.quantity)} × {formatFCFA(item.unitPrice)}
                        {item.taxRate > 0 ? ` · TVA ${item.taxRate}%` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 font-medium text-neutral-900 tabular">
                      {formatFCFA(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <dl className="space-y-1.5 rounded-lg border border-line bg-neutral-50/70 p-4 text-sm tabular">
              <div className="flex justify-between text-neutral-600">
                <dt>Sous-total HT</dt>
                <dd>{formatFCFA(invoice.subtotal)}</dd>
              </div>
              {invoice.discountAmount > 0 && (
                <div className="flex justify-between text-neutral-600">
                  <dt>Remise</dt>
                  <dd>−{formatFCFA(invoice.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <dt>TVA</dt>
                <dd>{formatFCFA(invoice.taxAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold text-neutral-900">
                <dt>Total TTC</dt>
                <dd>{formatFCFA(invoice.total)}</dd>
              </div>
              {invoice.amountPaid > 0 && (
                <div className="flex justify-between text-xs text-emerald-700">
                  <dt>Déjà réglé</dt>
                  <dd>{formatFCFA(invoice.amountPaid)}</dd>
                </div>
              )}
              <div className="flex justify-between pt-1 text-base font-semibold text-neutral-900">
                <dt>Reste à payer</dt>
                <dd>{formatFCFA(invoice.outstanding)}</dd>
              </div>
            </dl>
          </Card>

          {/* Payment selector */}
          <Suspense>
            <PublicPayClient
              invoiceId={invoice.id}
              outstanding={invoice.outstanding}
              status={invoice.status}
              provider={provider}
              mode={mode}
              providerConfigured={providerConfigured}
              channels={channels}
              defaultPhone={client?.phone ?? ""}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
