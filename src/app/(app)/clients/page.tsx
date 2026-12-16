import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Users } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { Avatar } from "@/components/ui/badge";
import { LiveSearchInput } from "@/components/ui/live-search";
import { Pagination } from "@/components/ui/pagination";
import { ClientsCardSkeleton } from "@/components/ui/skeleton";
import { ClientFormDialog } from "@/components/clients/client-form-dialog";
import { ClientRowMenu } from "@/components/clients/client-row-menu";
import { loadInvoiceSummaries } from "@/lib/data/queries";
import { computeClientBalances } from "@/lib/invoice/stats";
import { formatFCFA } from "@/lib/format";

export const metadata: Metadata = { title: "Clients" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

function normalize(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

async function ClientsContent({ q, parsedPage }: { q: string; parsedPage: number }) {
  const { clients, summaries } = await loadInvoiceSummaries();
  const needle = normalize(q);

  const filtered = computeClientBalances(clients, summaries).filter(
    ({ client }) =>
      !needle ||
      [client.name, client.email, client.phone, client.city, client.country, client.contactName ?? ""].some((v) =>
        normalize(v).includes(needle),
      ),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Number.isInteger(parsedPage) && parsedPage >= 1 ? Math.min(parsedPage, totalPages) : 1;
  const pageBalances = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const hrefForPage = (nextPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (nextPage > 1) params.set("page", String(nextPage));
    const s = params.toString();
    return s ? `/clients?${s}` : "/clients";
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="hidden text-xs text-neutral-500 sm:block tabular">
          {filtered.length} client{filtered.length > 1 ? "s" : ""}
        </p>
        <Suspense>
          <LiveSearchInput
            placeholder="Nom, email, téléphone, ville…"
            ariaLabel="Rechercher un client"
            className="sm:w-72"
          />
        </Suspense>
      </div>

      {pageBalances.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title={q ? "Aucun résultat" : "Aucun client"}
          description={
            q ? `Aucun client ne correspond à « ${q} ».` : "Ajoutez votre premier client pour commencer à facturer."
          }
        />
      ) : (
        <>
          {/* Mobile card list */}
          <ul className="divide-y divide-gray-100 md:hidden">
            {pageBalances.map(({ client, invoiceCount, billed, outstanding }) => (
              <li key={client.id} className="px-4 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/clients/${client.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar name={client.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-900">{client.name}</p>
                      <p className="truncate text-xs text-neutral-500">
                        {client.city ? `${client.city}, ` : ""}
                        {client.country} · {invoiceCount} facture{invoiceCount > 1 ? "s" : ""}
                      </p>
                    </div>
                  </Link>
                  <ClientRowMenu client={client} />
                </div>
                <Link
                  href={`/clients/${client.id}`}
                  className="mt-2.5 flex items-baseline justify-between pl-12 text-sm tabular"
                >
                  <span className="font-semibold text-neutral-900">{formatFCFA(billed)}</span>
                  {outstanding > 0 ? (
                    <span className="text-xs font-medium text-amber-700">Dû : {formatFCFA(outstanding)}</span>
                  ) : (
                    <span className="text-xs text-emerald-700">À jour</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[780px] text-sm tabular">
              <thead>
                <tr className="border-b border-line text-left text-xs text-neutral-500">
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-3 py-3 font-medium">Téléphone</th>
                  <th className="px-3 py-3 font-medium">Ville</th>
                  <th className="px-3 py-3 text-right font-medium">Factures</th>
                  <th className="px-3 py-3 text-right font-medium">Total facturé</th>
                  <th className="px-3 py-3 text-right font-medium">Reste dû</th>
                  <th className="px-4 py-3 text-right font-medium">Options</th>
                </tr>
              </thead>
              <tbody>
                {pageBalances.map(({ client, invoiceCount, billed, outstanding }) => (
                  <tr key={client.id} className="border-b border-gray-100 last:border-0 hover:bg-neutral-50/70">
                    <td className="px-5 py-3">
                      <Link href={`/clients/${client.id}`} className="group flex items-center gap-3">
                        <Avatar name={client.name} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-neutral-900 group-hover:underline">
                            {client.name}
                          </span>
                          <span className="block truncate text-xs text-neutral-500">{client.email || "—"}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-neutral-600">{client.phone || "—"}</td>
                    <td className="px-3 py-3 text-neutral-600">
                      {client.city || "—"}
                      {client.country && <span className="block text-xs text-neutral-400">{client.country}</span>}
                    </td>
                    <td className="px-3 py-3 text-right text-neutral-600">{invoiceCount}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-medium text-neutral-900">
                      {formatFCFA(billed)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      {outstanding > 0 ? (
                        <span className="font-medium text-amber-700">{formatFCFA(outstanding)}</span>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ClientRowMenu client={client} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={currentPage}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            hrefForPage={hrefForPage}
          />
        </>
      )}
    </Card>
  );
}

export default function ClientsPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const parsedPage = Number(searchParams.page ?? "1");

  return (
    <div className="px-4 py-6 sm:px-8">
      <PageHeader
        title="Clients"
        description="Coordonnées et soldes de vos clients en un coup d'œil."
        actions={
          <Suspense>
            <ClientFormDialog autoOpenParam="new" />
          </Suspense>
        }
      />

      <Suspense key={`${q}-${parsedPage}`} fallback={<ClientsCardSkeleton />}>
        <ClientsContent q={q} parsedPage={parsedPage} />
      </Suspense>
    </div>
  );
}
