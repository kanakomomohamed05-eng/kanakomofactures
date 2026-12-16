import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FileText, Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { LiveSearchInput } from "@/components/ui/live-search";
import { Pagination } from "@/components/ui/pagination";
import { InvoicesCardSkeleton } from "@/components/ui/skeleton";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { loadInvoiceSummaries } from "@/lib/data/queries";
import { formatFCFA } from "@/lib/format";
import type { DisplayStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Factures" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

const tabs: { value: DisplayStatus | "all"; label: string }[] = [
  { value: "all", label: "Toutes" },
  { value: "draft", label: "Brouillons" },
  { value: "sent", label: "Envoyées" },
  { value: "overdue", label: "En retard" },
  { value: "paid", label: "Payées" },
  { value: "cancelled", label: "Annulées" },
];

function normalize(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

async function InvoicesContent({
  status,
  q,
  parsedPage,
}: {
  status: DisplayStatus | "all";
  q: string;
  parsedPage: number;
}) {
  const { summaries } = await loadInvoiceSummaries();

  const counts = Object.fromEntries(
    tabs.map((t) => [
      t.value,
      t.value === "all" ? summaries.length : summaries.filter((s) => s.displayStatus === t.value).length,
    ]),
  );

  const needle = normalize(q);
  const filtered = summaries.filter(
    (s) =>
      (status === "all" || s.displayStatus === status) &&
      (!needle ||
        normalize(s.invoice.number).includes(needle) ||
        normalize(s.client?.name ?? "").includes(needle) ||
        s.invoice.items.some((i) => normalize(i.description).includes(needle))),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Number.isInteger(parsedPage) && parsedPage >= 1 ? Math.min(parsedPage, totalPages) : 1;
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const filteredTotal = filtered.reduce((a, r) => a + (r.displayStatus === "cancelled" ? 0 : r.total), 0);

  const buildHref = (nextStatus: string, nextPage = 1) => {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (q) params.set("q", q);
    if (nextPage > 1) params.set("page", String(nextPage));
    const s = params.toString();
    return s ? `/invoices?${s}` : "/invoices";
  };

  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-line px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filtrer par statut" className="-mx-1 flex gap-1 overflow-x-auto pb-0.5 lg:pb-0">
          {tabs.map((t) => (
            <Link
              key={t.value}
              href={buildHref(t.value, 1)}
              aria-current={status === t.value ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                status === t.value
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
              )}
            >
              {t.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[11px] tabular",
                  status === t.value ? "bg-white/20 text-white" : "bg-neutral-100 text-neutral-500",
                )}
              >
                {counts[t.value]}
              </span>
            </Link>
          ))}
        </nav>

        <Suspense>
          <LiveSearchInput
            placeholder="Client, n° de facture, prestation…"
            ariaLabel="Rechercher une facture"
            className="lg:w-72"
          />
        </Suspense>
      </div>

      {pageRows.length === 0 ? (
        <EmptyState
          icon={<FileText />}
          title={q ? "Aucun résultat" : "Aucune facture ici"}
          description={
            q ? `Aucune facture ne correspond à « ${q} ».` : "Créez votre première facture en moins d'une minute."
          }
          action={
            <ButtonLink
              href={q ? (status === "all" ? "/invoices" : `/invoices?status=${status}`) : "/invoices/new"}
              variant={q ? "secondary" : "primary"}
            >
              {q ? "Effacer la recherche" : "Créer une facture"}
            </ButtonLink>
          }
        />
      ) : (
        <>
          <InvoiceTable rows={pageRows} />
          <Pagination
            page={currentPage}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            hrefForPage={(p) => buildHref(status, p)}
            extraRight={
              <span>
                Total filtré : <span className="font-semibold text-neutral-900 tabular">{formatFCFA(filteredTotal)}</span>
              </span>
            }
          />
        </>
      )}
    </Card>
  );
}

export default function InvoicesPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string; page?: string };
}) {
  const status: DisplayStatus | "all" = tabs.some((t) => t.value === searchParams.status)
    ? (searchParams.status as DisplayStatus)
    : "all";
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const parsedPage = Number(searchParams.page ?? "1");

  return (
    <div className="px-4 py-6 sm:px-8">
      <PageHeader
        title="Factures"
        description="Suivez vos factures, leurs échéances et les paiements reçus."
        actions={
          <ButtonLink href="/invoices/new">
            <Plus />
            Nouvelle facture
          </ButtonLink>
        }
      />

      <Suspense key={`${status}-${q}-${parsedPage}`} fallback={<InvoicesCardSkeleton />}>
        <InvoicesContent status={status} q={q} parsedPage={parsedPage} />
      </Suspense>
    </div>
  );
}
