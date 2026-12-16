import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { resolveInvoiceCredentials } from "@/lib/payments";
import { verifyCinetpayTransaction } from "@/lib/payments/cinetpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let transactionId = "";
    let hintInvoiceId = "";

    if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        cpm_trans_id?: string;
        transaction_id?: string;
        cpm_custom?: string;
      };
      transactionId = body.cpm_trans_id || body.transaction_id || "";
      if (body.cpm_custom) {
        try {
          hintInvoiceId = (JSON.parse(body.cpm_custom) as { invoice_id?: string }).invoice_id ?? "";
        } catch {
          hintInvoiceId = "";
        }
      }
    } else {
      const formData = await request.formData();
      transactionId = String(formData.get("cpm_trans_id") || formData.get("transaction_id") || "");
      const rawCustom = String(formData.get("cpm_custom") || "");
      if (rawCustom) {
        try {
          hintInvoiceId = (JSON.parse(rawCustom) as { invoice_id?: string }).invoice_id ?? "";
        } catch {
          hintInvoiceId = "";
        }
      }
    }

    if (!transactionId) {
      return NextResponse.json({ error: "transaction_id manquant" }, { status: 400 });
    }

    const supabase = createClient();
    const creds = hintInvoiceId ? await resolveInvoiceCredentials(hintInvoiceId, supabase) : undefined;
    const verified = await verifyCinetpayTransaction(transactionId, creds?.cinetpay);
    if (!verified.accepted) {
      return NextResponse.json({ ok: true, accepted: false });
    }

    const invoiceId = verified.metadata?.invoice_id || hintInvoiceId;
    const channel = verified.metadata?.channel ?? "orange_money";

    if (!invoiceId || verified.amount <= 0) {
      return NextResponse.json({ error: "Métadonnées facture manquantes" }, { status: 400 });
    }

    const { error } = await supabase.rpc("complete_online_payment", {
      p_invoice_id: invoiceId,
      p_provider: "cinetpay",
      p_channel: channel,
      p_amount: Math.round(verified.amount),
      p_reference: transactionId,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidatePath("/dashboard");
    revalidatePath("/invoices");
    revalidatePath("/admin");
    revalidatePath(`/invoices/${invoiceId}`);
    revalidatePath(`/pay/${invoiceId}`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur webhook CinetPay";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
