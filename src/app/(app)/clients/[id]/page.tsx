import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, FileText, Mail, MapPin, Phone, Plus, Receipt } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardHeader, EmptyState } from "@/components/ui/card";
import { Avatar } from "@/components/ui/badge";
import { ClientFormDialog } from "@/components/clients/client-form-dialog";
import { ClientDeleteButton } from "@/components/clients/client-delete-button";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { getClient } from "@/lib/data";
import { loadInvoiceSummaries } from "@/lib/data/queries";
import { computeClientBalances } from "@/lib/invoice/stats";
import { formatDate, formatFCFA } from "@/lib/format";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const client = await getClient(params.id);
  return { title: client?.name ?? "Client introuvable" };
}

export default async function ClientDetailPage({ params }: { params: { id: string } }) {
  const client = await getClient(params.id);
  if (!client) notFound();
  const { summaries } = await loadInvoiceSummaries();
  const own = summaries.filter((s) => s.invoice.clientId === client.id);
  const [balance] = computeClientBalances([client], own);
  const paid = own.reduce((a, s) => a + (s.displayStatus === "cancelled" ? 0 : s.paid), 0);

  return (
    <div className="px-5 py-6 sm:px-8">
      <nav aria-label="Fil d'Ariane" className="mb-4 flex items-center gap-1.5 text-sm text-gray-500">
        <Link href="/clients" className="hover:text-gray-900">
          Clients
        </Link>
        <ChevronRight className="size-4" />
        <span className="font-medium text-gray-900">{client.name}</span>
      </nav>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={client.name} size="lg" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{client.name}</h1>
            <p className="text-sm text-gray-500">
              {client.contactName ? `${client.contactName} · ` : ""}Client depuis le {formatDate(client.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Suspense>
            <ClientFormDialog client={client} />
          </Suspense>
          <ClientDeleteButton clientId={client.id} clientName={client.name} redirectTo="/clients" />
          <ButtonLink href={`/invoices/new?client=${client.id}`}>
            <Plus />
            Nouvelle facture
          </ButtonLink>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold text-gray-900">Coordonnées</h2>
          <ul className="mt-4 space-y-3 text-sm text-gray-700">
            <li className="flex items-center gap-3">
              <Mail className="size-4 text-gray-400" />
              {client.email ? (
                <a href={`mailto:${client.email}`} className="hover:underline">
                  {client.email}
                </a>
              ) : (
                "—"
              )}
            </li>
            <li className="flex items-center gap-3">
              <Phone className="size-4 text-gray-400" />
              {client.phone ? (
                <a href={`tel:${client.phone.replace(/\s/g, "")}`} className="hover:underline">
                  {client.phone}
                </a>
              ) : (
                "—"
              )}
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 text-gray-400" />
              <span>
                {client.address}
                <span className="block text-gray-500">
                  {client.city}, {client.country}
                </span>
              </span>
            </li>
            {client.taxId && (
              <li className="flex items-center gap-3">
                <Receipt className="size-4 text-gray-400" />
                {client.taxId}
              </li>
            )}
          </ul>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
          {[
            { label: "Total facturé", value: balance!.billed },
            { label: "Total payé", value: paid },
            { label: "Reste dû", value: balance!.outstanding },
          ].map((s) => (
            <Card key={s.label} className="p-5">
              <p className="text-sm font-medium text-gray-500">{s.label}</p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-gray-900 tabular">{formatFCFA(s.value)}</p>
            </Card>
          ))}
        </div>
      </div>

      <Card className="mt-4">
        <CardHeader title="Factures" description={`${own.length} facture${own.length > 1 ? "s" : ""}`} />
        <div className="mt-3">
          {own.length === 0 ? (
            <EmptyState icon={<FileText />} title="Aucune facture" description="Ce client n'a pas encore été facturé." />
          ) : (
            <InvoiceTable rows={own} />
          )}
        </div>
      </Card>
    </div>
  );
}
