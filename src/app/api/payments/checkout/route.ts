import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAggregatorCheckout, isProviderConfigured, resolveInvoiceCredentials } from "@/lib/payments";
import type { AggregatorConfig, AggregatorMode, AggregatorProvider, Currency, OnlinePaymentChannel } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  invoiceId: z.string().uuid("Identifiant de facture invalide"),
  channel: z.enum(["orange_money", "wave", "moov_money", "card"]),
  customerPhone: z.string().trim().max(30).optional(),
});

interface PublicInvoiceRpcPayload {
  invoice: {
    id: string;
    number: string;
    status: string;
    currency: Currency;
    total: number;
    amountPaid: number;
    outstanding: number;
  };
  organization: {
    id: string;
    name: string;
    legalName: string;
    phone: string;
    country: string;
    paymentDetails?: {
      aggregator?: Partial<AggregatorConfig>;
    };
  };
  client: {
    name: string;
    email: string;
    phone: string;
    country: string;
  } | null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Paramètres de paiement invalides" },
        { status: 400 },
      );
    }

    const { invoiceId, channel, customerPhone } = parsed.data;
    const supabase = createClient();

    const { data: raw, error: rpcErr } = await supabase.rpc("get_public_invoice_for_payment", {
      p_invoice_id: invoiceId,
    });

    if (rpcErr || !raw) {
      return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
    }

    const data = raw as PublicInvoiceRpcPayload;
    if (data.invoice.status === "cancelled") {
      return NextResponse.json({ error: "Cette facture est annulée" }, { status: 400 });
    }
    if (data.invoice.outstanding <= 0 || data.invoice.status === "paid") {
      return NextResponse.json({ error: "Cette facture est déjà entièrement réglée" }, { status: 400 });
    }

    const agg = data.organization.paymentDetails?.aggregator;
    const provider: AggregatorProvider = agg?.provider === "cinetpay" ? "cinetpay" : "paydunya";
    const mode: AggregatorMode = agg?.mode === "live" ? "live" : "sandbox";
    const origin = new URL(request.url).origin;

    // Resolve merchant's own credentials first (with .env.local fallback)
    const credentials = await resolveInvoiceCredentials(data.invoice.id, supabase);

    // NEVER auto-approve a payment without a real PayDunya / CinetPay gateway check
    // (real balance check + USSD/PIN/3D-Secure verification happens strictly on the aggregator).
    if (!isProviderConfigured(provider, credentials)) {
      const providerLabel = provider === "paydunya" ? "PayDunya" : "CinetPay";
      const needed =
        provider === "paydunya"
          ? "Master Key, Private Key et Token PayDunya"
          : "API Key et Site ID CinetPay";
      return NextResponse.json(
        {
          error: `Paiement en ligne non activé : renseignez vos clés ${providerLabel} (${needed}) dans Paramètres → Paiements pour vérifier le solde et débiter réellement le client.`,
        },
        { status: 503 },
      );
    }

    const result = await createAggregatorCheckout({
      provider,
      mode,
      credentials,
      invoiceId: data.invoice.id,
      invoiceNumber: data.invoice.number,
      amount: data.invoice.outstanding,
      currency: data.invoice.currency,
      storeName: data.organization.legalName || data.organization.name,
      storePhone: data.organization.phone,
      channel: channel as OnlinePaymentChannel,
      customerName: data.client?.name,
      customerEmail: data.client?.email,
      customerPhone: customerPhone || data.client?.phone,
      customerCountry: data.client?.country || data.organization.country,
      origin,
    });

    // Record pending session in Postgres — invoice stays unpaid until real aggregator confirms debit
    await supabase.rpc("create_payment_session_record", {
      p_organization_id: data.organization.id,
      p_invoice_id: data.invoice.id,
      p_provider: provider,
      p_channel: channel,
      p_external_id: result.externalId,
      p_checkout_url: result.checkoutUrl,
      p_amount: data.invoice.outstanding,
      p_currency: data.invoice.currency,
    });

    return NextResponse.json({
      ok: true,
      provider,
      mode,
      simulated: false,
      checkoutUrl: result.checkoutUrl,
      reference: result.externalId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur lors de l'initialisation du paiement";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
