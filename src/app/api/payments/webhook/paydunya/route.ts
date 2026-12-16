import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { resolveInvoiceCredentials } from "@/lib/payments";
import { verifyPaydunyaHash } from "@/lib/payments/paydunya";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let payload: Record<string, unknown> = {};

    if (contentType.includes("application/json")) {
      payload = (await request.json()) as Record<string, unknown>;
    } else {
      const formData = await request.formData();
      const rawData = formData.get("data");
      if (typeof rawData === "string") {
        payload = JSON.parse(rawData) as Record<string, unknown>;
      } else {
        payload = Object.fromEntries(formData.entries());
      }
    }

    const data = (payload.data ?? payload) as {
      hash?: string;
      status?: string;
      invoice?: { token?: string; total_amount?: number | string };
      custom_data?: { invoice_id?: string; channel?: string };
    };

    const invoiceId = data.custom_data?.invoice_id;
    const supabase = createClient();
    const creds = invoiceId ? await resolveInvoiceCredentials(invoiceId, supabase) : undefined;

    if (!verifyPaydunyaHash(data.hash, creds?.paydunya.masterKey)) {
      return NextResponse.json({ error: "Signature PayDunya invalide" }, { status: 401 });
    }

    if (data.status !== "completed") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const channel = data.custom_data?.channel ?? "orange_money";
    const amount = Math.round(Number(data.invoice?.total_amount ?? 0));
    const reference = data.invoice?.token ?? `PAYDUNYA-${Date.now()}`;

    if (!invoiceId || amount <= 0) {
      return NextResponse.json({ error: "Données de facture incomplètes" }, { status: 400 });
    }

    const { error } = await supabase.rpc("complete_online_payment", {
      p_invoice_id: invoiceId,
      p_provider: "paydunya",
      p_channel: channel,
      p_amount: amount,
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

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur webhook PayDunya";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
