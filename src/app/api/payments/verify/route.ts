import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { resolveInvoiceCredentials } from "@/lib/payments";
import { confirmPaydunyaInvoice } from "@/lib/payments/paydunya";
import { verifyCinetpayTransaction } from "@/lib/payments/cinetpay";
import type { AggregatorConfig, AggregatorMode, AggregatorProvider } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const verifySchema = z.object({
  invoiceId: z.string().uuid(),
  provider: z.enum(["paydunya", "cinetpay"]),
  reference: z.string().min(3).max(160),
});

/**
 * Verifies a returning PayDunya (`token`) or CinetPay (`ref`) payment directly
 * with the aggregator API and marks the invoice paid immediately if confirmed.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Paramètres de vérification invalides" }, { status: 400 });
    }

    const { invoiceId, provider, reference } = parsed.data;
    const supabase = createClient();

    const { data: raw } = await supabase.rpc("get_public_invoice_for_payment", {
      p_invoice_id: invoiceId,
    });
    if (!raw) {
      return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
    }

    const payload = raw as {
      invoice: { status: string; outstanding: number };
      organization: { paymentDetails?: { aggregator?: Partial<AggregatorConfig> } };
    };
    const mode: AggregatorMode =
      payload.organization.paymentDetails?.aggregator?.mode === "live" ? "live" : "sandbox";

    const credentials = await resolveInvoiceCredentials(invoiceId, supabase);

    let confirmed = false;
    let amount = 0;
    let channel = "orange_money";

    if ((provider as AggregatorProvider) === "paydunya") {
      const check = await confirmPaydunyaInvoice(reference, mode, credentials.paydunya);
      confirmed = check.completed;
      amount = check.amount;
      if (check.channel) channel = check.channel;
    } else {
      const check = await verifyCinetpayTransaction(reference, credentials.cinetpay);
      confirmed = check.accepted;
      amount = check.amount;
      if (check.metadata?.channel) channel = check.metadata.channel;
    }

    if (!confirmed || amount <= 0) {
      return NextResponse.json({ ok: true, confirmed: false });
    }

    const { error } = await supabase.rpc("complete_online_payment", {
      p_invoice_id: invoiceId,
      p_provider: provider,
      p_channel: channel,
      p_amount: Math.round(amount),
      p_reference: reference,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidatePath("/dashboard");
    revalidatePath("/invoices");
    revalidatePath("/admin");
    revalidatePath(`/invoices/${invoiceId}`);
    revalidatePath(`/pay/${invoiceId}`);

    return NextResponse.json({ ok: true, confirmed: true, reference });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur de vérification du paiement";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
