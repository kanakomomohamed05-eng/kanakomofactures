import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Clock, FileText, Plus, Wallet } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardHeader, PageHeader } from "@/components/ui/card";
import { Avatar } from "@/components/ui/badge";
import { DashboardDataSkeleton } from "@/components/ui/skeleton";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { DashboardPeriodFilter } from "@/components/dashboard/period-filter";
import { DashboardRealtimeSync } from "@/components/dashboard/realtime-sync";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { getCurrentUser, getOrganization } from "@/lib/data";
import { loadInvoiceSummaries } from "@/lib/data/queries";
import {
  computeClientBalances,
  computeDashboardStats,
  computeMonthlySeriesForRange,
} from "@/lib/invoice/stats";
import { formatDate, formatFCFA, todayISO } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/invoice/status";
import type { DisplayStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord" };
export const dynamic = "force-dynamic";

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Notion-inspired monochrome KPI card: neutral icon chip, clean hierarchy, zero color clutter. */
function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: React.ReactNode;
  icon: React.ReactNode;
}) {
  return (
    <Card className="min-w-0 p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[13px] font-medium text-gray-500">{label}</p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600 [&_svg]:size-4">
          {icon}
        </span>
      </div>
      <p className="mt-3 truncate text-xl font-semibold leading-tight tracking-tight text-gray-900 tabular sm:text-[22px]">
        {value}
      </p>
      <div className="mt-1.5 text-xs text-gray-500">{sub}</div>
    </Card>
  );
}

const breakdownOrder: DisplayStatus[] = ["paid", "sent", "overdue", "draft", "cancelled"];
const breakdownColors: Record<DisplayStatus, string> = {
  paid: "bg-gray-900",
  sent: "bg-gray-500",
  overdue: "bg-red-500",
  draft: "bg-gray-300",
  cancelled: "bg-gray-200",
};

/** Async server section: never renders until Supabase data is loaded (Suspense displays skeletons in the meantime). */
async function DashboardData({ from, to }: { from: string; to: string }) {
  const [org, { today, summaries, clients }] = await Promise.all([getOrganization(), loadInvoiceSummaries()]);

  const filteredSummaries = summaries.filter((s) => {
    if (from && s.invoice.issueDate < from) return false;
    if (to && s.invoice.issueDate > to) return false;
    return true;
  });

  const stats = computeDashboardStats(filteredSummaries);
  const series = computeMonthlySeriesForRange(filteredSummaries, from, to, today);
  const topClients = computeClientBalances(clients, filteredSummaries)
    .filter((c) => c.billed > 0)
    .sort((a, b) => b.billed - a.billed)
    .slice(0, 5);
  const collectionRate = stats.billed > 0 ? Math.round((stats.paid / stats.billed) * 100) : 0;

  return (
    <>
      <DashboardRealtimeSync organizationId={org.id} />

      <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total des factures"
          value={String(stats.invoiceCount)}
          icon={<FileText />}
          sub={`${stats.countByStatus.draft} brouillon${stats.countByStatus.draft > 1 ? "s" : ""} · ${stats.countByStatus.paid} payée${stats.countByStatus.paid > 1 ? "s" : ""}`}
        />
        <StatCard
          label="Montant facturé"
          value={formatFCFA(stats.billed)}
          icon={<Wallet />}
          sub="Factures émises, TTC"
        />
        <StatCard
          label="Montant payé"
          value={formatFCFA(stats.paid)}
          icon={<CheckCircle2 />}
          sub={`${collectionRate} % du montant facturé`}
        />
        <StatCard
          label="En attente"
          value={formatFCFA(stats.outstanding)}
          icon={<Clock />}
          sub={
            stats.overdue > 0 ? (
              <span className="inline-flex items-center gap-1 font-medium text-red-600">
                <AlertCircle className="size-3.5 shrink-0" />
                <span className="truncate">dont {formatFCFA(stats.overdue)} en retard</span>
              </span>
            ) : (
              "Aucun retard de paiement"
            )
          }
        />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader
            title="Facturé vs encaissé"
            description={from || to ? `${series.length} mois sélectionnés` : "6 derniers mois"}
            action={
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-gray-200" /> Facturé
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-gray-900" /> Encaissé
                </span>
              </div>
            }
          />
          <div className="px-3 pb-4 pt-3">
            <RevenueChart data={series} />
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader
            title="Répartition par statut"
            description={`${stats.invoiceCount} facture${stats.invoiceCount > 1 ? "s" : ""}`}
          />
          <div className="px-5 pb-5 pt-4">
            <div className="flex h-2 overflow-hidden rounded-full bg-gray-100">
              {stats.invoiceCount > 0 &&
                breakdownOrder.map((s) =>
                  stats.countByStatus[s] > 0 ? (
                    <span
                      key={s}
                      className={breakdownColors[s]}
                      style={{ width: `${(stats.countByStatus[s] / stats.invoiceCount) * 100}%` }}
                    />
                  ) : null,
                )}
            </div>
            <ul className="mt-5 space-y-2.5">
              {breakdownOrder.map((s) => (
                <li key={s}>
                  <Link
                    href={`/invoices?status=${s}`}
                    className="flex items-center justify-between rounded-lg px-2 py-1 text-sm transition-colors hover:bg-gray-50"
                  >
                    <span className="flex items-center gap-2.5 text-gray-700">
                      <span className={cn("size-2 rounded-full", breakdownColors[s])} />
                      {STATUS_LABELS[s]}
                    </span>
                    <span className="font-medium text-gray-900 tabular">{stats.countByStatus[s]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader
            title="Factures récentes"
            description={from || to ? "Sur la période sélectionnée" : "Les 6 dernières factures"}
            action={
              <ButtonLink href="/invoices" variant="ghost" size="sm">
                <span>Tout voir</span>
                <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </ButtonLink>
            }
          />
          <div className="mt-3">
            {filteredSummaries.length === 0 ? (
              <p className="px-5 pb-6 pt-2 text-sm text-neutral-500">Aucune facture sur cette période.</p>
            ) : (
              <InvoiceTable rows={filteredSummaries.slice(0, 6)} compact />
            )}
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader
            title="Meilleurs clients"
            description="Par montant facturé"
            action={
              <ButtonLink href="/clients" variant="ghost" size="sm">
                <span>Tout voir</span>
                <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </ButtonLink>
            }
          />
          {topClients.length === 0 ? (
            <p className="px-5 pb-6 pt-4 text-sm text-neutral-500">Aucun client facturé sur cette période.</p>
          ) : (
            <ul className="space-y-1 px-3 pb-4 pt-3">
              {topClients.map(({ client, billed, outstanding }) => (
                <li key={client.id}>
                  <Link
                    href={`/clients/${client.id}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-gray-50"
                  >
                    <Avatar name={client.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-gray-900">{client.name}</span>
                      <span className="block truncate text-xs text-gray-500">
                        {outstanding > 0 ? `${formatFCFA(outstanding)} à encaisser` : "À jour"}
                      </span>
                    </span>
                    <span className="whitespace-nowrap text-sm font-semibold text-gray-900 tabular">
                      {formatFCFA(billed)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { from?: string; to?: string };
}) {
  const user = await getCurrentUser();
  const today = todayISO();

  let from = searchParams.from && ISO_RE.test(searchParams.from) ? searchParams.from : "";
  let to = searchParams.to && ISO_RE.test(searchParams.to) ? searchParams.to : "";
  if (from && to && from > to) {
    const tmp = from;
    from = to;
    to = tmp;
  }

  const firstName = user.fullName.split(" ")[0] || "Bonjour";
  const periodDescription =
    from && to
      ? `Du ${formatDate(from)} au ${formatDate(to)}`
      : from
        ? `Depuis le ${formatDate(from)}`
        : to
          ? `Jusqu'au ${formatDate(to)}`
          : `Activité au ${formatDate(today)}.`;

  return (
    <div className="px-4 py-6 sm:px-8">
      <PageHeader
        title={`Bonjour ${firstName}`}
        description={periodDescription}
        actions={
          <>
            <ButtonLink href="/invoices" variant="secondary">
              Voir les factures
            </ButtonLink>
            <ButtonLink href="/invoices/new">
              <Plus />
              Nouvelle facture
            </ButtonLink>
          </>
        }
      />

      <DashboardPeriodFilter from={from} to={to} today={today} />

      <Suspense key={`${from}-${to}`} fallback={<DashboardDataSkeleton />}>
        <DashboardData from={from} to={to} />
      </Suspense>
    </div>
  );
}
