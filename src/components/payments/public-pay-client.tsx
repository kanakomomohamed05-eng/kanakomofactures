"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, Lock, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { AggregatorBadge, PaymentMethodIcon } from "@/components/payments/payment-icons";
import { formatFCFA } from "@/lib/format";
import { AGGREGATOR_LABELS, ONLINE_CHANNEL_META } from "@/lib/labels";
import type { AggregatorMode, AggregatorProvider, OnlinePaymentChannel } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PublicPayClientProps {
  invoiceId: string;
  outstanding: number;
  status: string;
  provider: AggregatorProvider;
  mode: AggregatorMode;
  providerConfigured: boolean;
  channels: OnlinePaymentChannel[];
  defaultPhone?: string;
}

export function PublicPayClient({
  invoiceId,
  outstanding,
  status,
  provider,
  mode,
  providerConfigured,
  channels,
  defaultPhone = "",
}: PublicPayClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const availableChannels: OnlinePaymentChannel[] =
    channels.length > 0 ? channels : ["orange_money", "wave", "moov_money", "card"];
  const [selected, setSelected] = useState<OnlinePaymentChannel>(availableChannels[0]!);
  const [phone, setPhone] = useState(defaultPhone);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [paidRef, setPaidRef] = useState<string | null>(null);

  const returnStatus = searchParams.get("status");
  const returnRef = searchParams.get("token") || searchParams.get("ref") || "";
  const returnProvider = (searchParams.get("provider") as AggregatorProvider | null) || provider;

  useEffect(() => {
    if (returnStatus !== "success" || !returnRef || status === "paid" || outstanding <= 0) return;
    let cancelled = false;
    setVerifying(true);
    fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoiceId,
        provider: returnProvider,
        reference: returnRef,
      }),
    })
      .then((r) => r.json())
      .then((data: { ok?: boolean; confirmed?: boolean; reference?: string }) => {
        if (cancelled) return;
        if (data.confirmed) {
          setPaidRef(data.reference ?? returnRef);
          toast.success("Paiement confirmé !");
          router.refresh();
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setVerifying(false);
      });
    return () => {
      cancelled = true;
    };
  }, [invoiceId, outstanding, returnProvider, returnRef, returnStatus, router, status]);

  if (status === "paid" || outstanding <= 0 || paidRef) {
    return (
      <Card className="p-6">
        <div className="flex size-10 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="size-5" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-neutral-900">Facture réglée</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Merci ! Le paiement a bien été enregistré.
          {paidRef ? ` Référence : ${paidRef}.` : ""}
        </p>
      </Card>
    );
  }

  if (status === "cancelled") {
    return (
      <Card className="p-6">
        <h2 className="text-base font-semibold text-neutral-900">Facture annulée</h2>
        <p className="mt-1 text-sm text-neutral-500">Cette facture n&apos;est plus payable en ligne.</p>
      </Card>
    );
  }

  const meta = ONLINE_CHANNEL_META[selected];

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (meta.requiresPhone && phone.trim().length < 8) {
      toast.error("Renseignez votre numéro Mobile Money");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId,
          channel: selected,
          customerPhone: phone.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        checkoutUrl?: string;
        simulated?: boolean;
        reference?: string;
      };

      if (!res.ok || !data.ok) {
        toast.error(data.error || "Impossible d'initier le paiement");
        return;
      }

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }

      if (data.simulated) {
        setPaidRef(data.reference ?? null);
        toast.success(`Paiement test ${AGGREGATOR_LABELS[provider]} validé`, {
          description: `${formatFCFA(outstanding)} · ${meta.label}`,
        });
        router.refresh();
      }
    } catch {
      toast.error("Erreur réseau lors du paiement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-neutral-900">Payer en ligne</h2>
        <div className="flex items-center gap-1.5">
          <AggregatorBadge provider={provider} />
          {mode === "sandbox" && (
            <span className="rounded border border-line bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600">
              Test
            </span>
          )}
        </div>
      </div>

      <p className="mt-1 text-xs text-neutral-500">
        Choisissez votre moyen de paiement via {AGGREGATOR_LABELS[provider]}.
      </p>

      {verifying && (
        <div className="mt-3 rounded-lg border border-line bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
          Vérification du paiement auprès de {AGGREGATOR_LABELS[returnProvider]}…
        </div>
      )}

      {returnStatus === "cancelled" && (
        <div className="mt-3 rounded-lg border border-line bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
          Le paiement a été annulé. Vous pouvez choisir un moyen ci-dessous pour réessayer.
        </div>
      )}

      {!providerConfigured && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2.5 text-xs text-red-700">
          Passerelle {AGGREGATOR_LABELS[provider]} non activée : renseignez vos clés API marchand dans{" "}
          <span className="font-semibold">Paramètres → Paiements</span> pour vérifier le solde et encaisser réellement.
        </div>
      )}

      <form onSubmit={handlePay} className="mt-4 space-y-4">
        <div className="space-y-2" role="radiogroup" aria-label="Moyen de paiement">
          {availableChannels.map((ch) => {
            const item = ONLINE_CHANNEL_META[ch];
            const active = selected === ch;
            return (
              <button
                key={ch}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(ch)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                  active
                    ? "border-neutral-900 bg-neutral-50"
                    : "border-line bg-white hover:border-neutral-300",
                )}
              >
                <PaymentMethodIcon method={ch} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">{item.label}</p>
                  <p className="truncate text-xs text-neutral-500">{item.description}</p>
                </div>
                <span
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full border",
                    active ? "border-neutral-900 bg-neutral-900" : "border-neutral-300 bg-white",
                  )}
                >
                  {active && <span className="size-1.5 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>

        {meta.requiresPhone && (
          <TextField
            label={`Numéro ${meta.shortLabel}`}
            type="tel"
            required
            placeholder="Ex. +223 70 00 00 00"
            icon={<Phone />}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        )}

        <Button type="submit" className="w-full" disabled={loading || !providerConfigured}>
          {loading ? "Redirection sécurisée…" : `Payer ${formatFCFA(outstanding)}`}
          <ArrowRight />
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-400">
          <Lock className="size-3 shrink-0" />
          Paiement sécurisé via {AGGREGATOR_LABELS[provider]} (FCFA)
        </p>
      </form>
    </Card>
  );
}
