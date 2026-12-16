import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardHeader, PageHeader } from "@/components/ui/card";
import { Skeleton, StatCardSkeleton } from "@/components/ui/skeleton";
import { AggregatorBadge, PaymentMethodIcon } from "@/components/payments/payment-icons";
import {
  getOrganization,
  getPaymentCredentialsStatus,
  listInvoices,
  listOrganizationMembers,
  listPaymentSessions,
} from "@/lib/data";
import { formatDateShort, formatFCFA } from "@/lib/format";
import { AGGREGATOR_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/labels";
import type { PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Administration & Encaissements" };
export const dynamic = "force-dynamic";

const METHOD_ORDER: PaymentMethod[] = [
  "orange_money",
  "wave",
  "moov_money",
  "card",
  "mtn_momo",
  "bank_transfer",
  "cash",
  "other",
];

function AdminSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Skeleton className="h-72 rounded-lg xl:col-span-2" />
        <Skeleton className="h-72 rounded-lg" />
      </div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}

async function AdminContent() {
  const [org, creds, invoices, sessions, members] = await Promise.all([
    getOrganization(),
    getPaymentCredentialsStatus(),
    listInvoices(),
    listPaymentSessions(),
    listOrganizationMembers(),
  ]);

  // Aggregate real collected revenue by payment method
  const byMethod = new Map<PaymentMethod, { amount: number; count: number }>();
  for (const m of METHOD_ORDER) byMethod.set(m, { amount: 0, count: 0 });

  let totalCollected = 0;
  let totalPaymentCount = 0;
  for (const inv of invoices) {
    for (const p of inv.payments) {
      const entry = byMethod.get(p.method) ?? { amount: 0, count: 0 };
      entry.amount += p.amount;
      entry.count += 1;
      byMethod.set(p.method, entry);
      totalCollected += p.amount;
      totalPaymentCount += 1;
    }
  }

  const agg = org.paymentDetails.aggregator;
  const provider = agg?.provider === "cinetpay" ? "cinetpay" : "paydunya";
  const mode = agg?.mode === "live" ? "live" : "sandbox";
  const keysReady = provider === "paydunya" ? creds.paydunyaConfigured : creds.cinetpayConfigured;
  const completedSessions = sessions.filter((s) => s.status === "completed").length;

  const checklist = [
    {
      label: "Informations entreprise complétées",
      done: Boolean(org.name && (org.email || org.phone)),
      href: "/settings",
    },
    {
      label: `Clés API ${AGGREGATOR_LABELS[provider]} configurées`,
      done: keysReady,
      href: "/settings",
    },
    {
      label: "Mode Production (Live) activé",
      done: mode === "live" && keysReady,
      href: "/settings",
    },
    {
      label: "Coordonnées Mobile Money / Banque renseignées",
      done: Boolean(
        org.paymentDetails.orangeMoney ||
          org.paymentDetails.wave ||
          org.paymentDetails.moovMoney ||
          org.paymentDetails.iban,
      ),
      href: "/settings",
    },
  ];

  const invoiceNumberById = new Map(invoices.map((i) => [i.id, i.status === "draft" ? "Brouillon" : i.number]));

  return (
    <>
      <section aria-label="Indicateurs administration" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="min-w-0 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[13px] font-medium text-gray-500">Total encaissé</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600">
              <Wallet className="size-4" />
            </span>
          </div>
          <p className="mt-3 truncate text-xl font-semibold text-gray-900 tabular sm:text-[22px]">
            {formatFCFA(totalCollected)}
          </p>
          <p className="mt-1.5 text-xs text-gray-500">
            {totalPaymentCount} encaissement{totalPaymentCount > 1 ? "s" : ""} enregistré{totalPaymentCount > 1 ? "s" : ""}
          </p>
        </Card>

        <Card className="min-w-0 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[13px] font-medium text-gray-500">Agrégateur actif</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600">
              <CreditCard className="size-4" />
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <AggregatorBadge provider={provider} />
            <span className="rounded border border-line bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-700">
              {mode === "live" ? "Production" : "Sandbox"}
            </span>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {keysReady ? "Clés marchand actives" : "Clés API à configurer dans Paramètres"}
          </p>
        </Card>

        <Card className="min-w-0 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[13px] font-medium text-gray-500">Transactions en ligne</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600">
              <ShieldCheck className="size-4" />
            </span>
          </div>
          <p className="mt-3 truncate text-xl font-semibold text-gray-900 tabular sm:text-[22px]">
            {sessions.length}
          </p>
          <p className="mt-1.5 text-xs text-gray-500">
            {completedSessions} validée{completedSessions > 1 ? "s" : ""}
          </p>
        </Card>

        <Card className="min-w-0 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[13px] font-medium text-gray-500">Utilisateurs</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600">
              <Users className="size-4" />
            </span>
          </div>
          <p className="mt-3 truncate text-xl font-semibold text-gray-900 tabular sm:text-[22px]">
            {members.length}
          </p>
          <p className="mt-1.5 text-xs text-gray-500">Membre{members.length > 1 ? "s" : ""} de {org.name}</p>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3">
        {/* Revenue by payment method with real brand icons */}
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader
            title="Encaissements par moyen de paiement"
            description="Répartition des montants reçus (Mobile Money, Cartes, Virement, Espèces)"
            action={
              <ButtonLink href="/settings" variant="ghost" size="sm">
                Configurer
              </ButtonLink>
            }
          />
          <ul className="divide-y divide-gray-100 px-5 pb-3 pt-2">
            {METHOD_ORDER.map((method) => {
              const entry = byMethod.get(method)!;
              const pct = totalCollected > 0 ? Math.round((entry.amount / totalCollected) * 100) : 0;
              return (
                <li key={method} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <PaymentMethodIcon method={method} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-neutral-900">
                          {PAYMENT_METHOD_LABELS[method]}
                        </p>
                        <p className="text-xs text-neutral-500 tabular">
                          {entry.count} paiement{entry.count > 1 ? "s" : ""} · {pct} %
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-neutral-900 tabular">
                      {formatFCFA(entry.amount)}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-neutral-900 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Production checklist + Members */}
        <div className="space-y-4">
          <Card className="min-w-0">
            <CardHeader title="Checklist mise en production" description="Prêt pour encaisser de vrais clients" />
            <ul className="space-y-2.5 px-5 pb-5 pt-4">
              {checklist.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="flex items-start gap-2.5 rounded-lg border border-line px-3 py-2.5 text-xs transition-colors hover:border-neutral-300"
                  >
                    <CheckCircle2
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        item.done ? "text-emerald-600" : "text-neutral-300",
                      )}
                    />
                    <span className={cn("font-medium", item.done ? "text-neutral-900" : "text-neutral-600")}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="min-w-0">
            <CardHeader title="Équipe & Rôles" description={`${members.length} compte${members.length > 1 ? "s" : ""}`} />
            <ul className="divide-y divide-gray-100 px-5 pb-3 pt-2">
              {members.map((m) => (
                <li key={m.userId} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={m.fullName} size="sm" />
                    <span className="truncate text-sm font-medium text-neutral-900">{m.fullName}</span>
                  </div>
                  <span className="shrink-0 rounded-full border border-line bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
                    {m.role === "owner" ? "Administrateur" : "Membre"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Online checkout sessions log */}
      <section className="mt-4">
        <Card className="min-w-0">
          <CardHeader
            title="Journal des paiements en ligne"
            description="Sessions PayDunya & CinetPay générées depuis vos liens /pay/[id]"
          />
          {sessions.length === 0 ? (
            <p className="px-5 pb-6 pt-3 text-sm text-neutral-500">
              Aucune transaction en ligne pour le moment. Partagez un lien de paiement depuis une facture pour encaisser vos clients.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-gray-100 md:hidden">
                {sessions.map((s) => (
                  <li key={s.id} className="px-4 py-3.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PaymentMethodIcon
                          method={s.channel === "all" ? "other" : s.channel}
                          size="sm"
                        />
                        <Link
                          href={`/invoices/${s.invoiceId}`}
                          className="truncate font-medium text-neutral-900 hover:underline"
                        >
                          {invoiceNumberById.get(s.invoiceId) ?? "Facture"}
                        </Link>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                          s.status === "completed"
                            ? "bg-emerald-100/80 text-emerald-800"
                            : s.status === "failed"
                              ? "bg-red-100/80 text-red-700"
                              : "bg-neutral-100 text-neutral-700",
                        )}
                      >
                        {s.status === "completed" ? "Validé" : s.status === "failed" ? "Échoué" : "En attente"}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-neutral-500 tabular">
                      <span>
                        {AGGREGATOR_LABELS[s.provider]} · {s.externalId}
                      </span>
                      <span className="font-semibold text-neutral-900">{formatFCFA(s.amount)}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[700px] text-sm tabular">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-neutral-500">
                      <th className="px-5 py-3 font-medium">Facture</th>
                      <th className="px-3 py-3 font-medium">Moyen</th>
                      <th className="px-3 py-3 font-medium">Agrégateur</th>
                      <th className="px-3 py-3 font-medium">Référence</th>
                      <th className="px-3 py-3 font-medium">Date</th>
                      <th className="px-3 py-3 text-right font-medium">Montant</th>
                      <th className="px-5 py-3 text-right font-medium">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s) => (
                      <tr key={s.id} className="border-b border-gray-100 last:border-0 hover:bg-neutral-50/70">
                        <td className="px-5 py-3">
                          <Link
                            href={`/invoices/${s.invoiceId}`}
                            className="font-medium text-neutral-900 hover:underline"
                          >
                            {invoiceNumberById.get(s.invoiceId) ?? "Facture"}
                          </Link>
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-flex items-center gap-2">
                            <PaymentMethodIcon
                              method={s.channel === "all" ? "other" : s.channel}
                              size="sm"
                            />
                            <span className="text-neutral-700">
                              {PAYMENT_METHOD_LABELS[s.channel === "all" ? "other" : s.channel]}
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <AggregatorBadge provider={s.provider} />
                        </td>
                        <td className="px-3 py-3 font-mono text-xs text-neutral-600">{s.externalId}</td>
                        <td className="px-3 py-3 text-neutral-600">{formatDateShort(s.createdAt.slice(0, 10))}</td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-medium text-neutral-900">
                          {formatFCFA(s.amount)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium leading-none",
                              s.status === "completed"
                                ? "bg-emerald-100/80 text-emerald-800"
                                : s.status === "failed"
                                  ? "bg-red-100/80 text-red-700"
                                  : "bg-neutral-100 text-neutral-700",
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                s.status === "completed"
                                  ? "bg-emerald-600"
                                  : s.status === "failed"
                                    ? "bg-red-500"
                                    : "bg-neutral-500",
                              )}
                            />
                            {s.status === "completed" ? "Validé" : s.status === "failed" ? "Échoué" : "En attente"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </section>
    </>
  );
}

export default function AdminPage() {
  return (
    <div className="px-4 py-6 sm:px-8">
      <PageHeader
        title="Administration & Encaissements"
        description="Suivez vos revenus réels par moyen de paiement, vos transactions PayDunya / CinetPay et votre équipe."
        actions={
          <ButtonLink href="/settings" variant="secondary">
            Paramètres paiements
          </ButtonLink>
        }
      />

      <Suspense fallback={<AdminSkeleton />}>
        <AdminContent />
      </Suspense>
    </div>
  );
}
