import "server-only";
import { createHash } from "node:crypto";
import type { AggregatorMode, OnlinePaymentChannel } from "@/lib/types";

export interface PaydunyaCredentials {
  masterKey: string;
  privateKey: string;
  token: string;
}

export interface PaydunyaCheckoutInput {
  mode: AggregatorMode;
  credentials: PaydunyaCredentials;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  storeName: string;
  storePhone?: string;
  channel: OnlinePaymentChannel;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  returnUrl: string;
  cancelUrl: string;
  callbackUrl: string;
}

export interface AggregatorCheckoutResult {
  checkoutUrl: string;
  externalId: string;
  simulated: boolean;
}

const PAYDUNYA_CHANNEL_MAP: Record<OnlinePaymentChannel, string[]> = {
  orange_money: ["orange-money-mali", "orange-money-senegal", "orange-money-ci", "orange-money-burkina"],
  moov_money: ["moov-mali", "moov-ci", "moov-burkina", "moov-benin", "moov-togo"],
  wave: ["wave-senegal", "wave-ci"],
  card: ["card"],
};

export function hasPaydunyaCredentials(creds?: Partial<PaydunyaCredentials>): boolean {
  const masterKey = creds?.masterKey || process.env.PAYDUNYA_MASTER_KEY;
  const privateKey = creds?.privateKey || process.env.PAYDUNYA_PRIVATE_KEY;
  const token = creds?.token || process.env.PAYDUNYA_TOKEN;
  return Boolean(masterKey && privateKey && token);
}

export async function createPaydunyaCheckout(input: PaydunyaCheckoutInput): Promise<AggregatorCheckoutResult> {
  const { masterKey, privateKey, token } = input.credentials;

  if (!masterKey || !privateKey || !token) {
    throw new Error("Clés PayDunya manquantes (Master Key, Private Key, Token).");
  }

  const endpoint =
    input.mode === "live"
      ? "https://app.paydunya.com/api/v1/checkout-invoice/create"
      : "https://app.paydunya.com/sandbox-api/v1/checkout-invoice/create";

  const payload = {
    invoice: {
      total_amount: Math.round(input.amount),
      description: `Paiement ${input.invoiceNumber} — ${input.storeName}`,
      channels: PAYDUNYA_CHANNEL_MAP[input.channel],
    },
    store: {
      name: input.storeName,
      phone: input.storePhone || undefined,
    },
    custom_data: {
      invoice_id: input.invoiceId,
      channel: input.channel,
      customer_phone: input.customerPhone || "",
    },
    actions: {
      callback_url: input.callbackUrl,
      return_url: input.returnUrl,
      cancel_url: input.cancelUrl,
    },
  };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "PAYDUNYA-MASTER-KEY": masterKey,
      "PAYDUNYA-PRIVATE-KEY": privateKey,
      "PAYDUNYA-TOKEN": token,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await res.json()) as {
    response_code?: string;
    response_text?: string;
    token?: string;
  };

  if (!res.ok || data.response_code !== "00" || !data.response_text || !data.token) {
    throw new Error(data.response_text || "Impossible d'initialiser le paiement PayDunya.");
  }

  return {
    checkoutUrl: data.response_text,
    externalId: data.token,
    simulated: false,
  };
}

/** Confirms a PayDunya checkout invoice status directly with PayDunya API. */
export async function confirmPaydunyaInvoice(
  invoiceToken: string,
  mode: AggregatorMode,
  credentials: PaydunyaCredentials,
): Promise<{
  completed: boolean;
  amount: number;
  invoiceId?: string;
  channel?: string;
}> {
  const endpoint =
    mode === "live"
      ? `https://app.paydunya.com/api/v1/checkout-invoice/confirm/${encodeURIComponent(invoiceToken)}`
      : `https://app.paydunya.com/sandbox-api/v1/checkout-invoice/confirm/${encodeURIComponent(invoiceToken)}`;

  const res = await fetch(endpoint, {
    method: "GET",
    headers: {
      "PAYDUNYA-MASTER-KEY": credentials.masterKey,
      "PAYDUNYA-PRIVATE-KEY": credentials.privateKey,
      "PAYDUNYA-TOKEN": credentials.token,
    },
    cache: "no-store",
  });

  const body = (await res.json()) as {
    response_code?: string;
    status?: string;
    invoice?: { total_amount?: number | string };
    custom_data?: { invoice_id?: string; channel?: string };
  };

  return {
    completed: body.response_code === "00" && body.status === "completed",
    amount: Math.round(Number(body.invoice?.total_amount ?? 0)),
    invoiceId: body.custom_data?.invoice_id,
    channel: body.custom_data?.channel,
  };
}

/** Verifies PayDunya IPN hash: SHA-512 of the Master Key. */
export function verifyPaydunyaHash(receivedHash: string | undefined, masterKey?: string): boolean {
  const key = masterKey || process.env.PAYDUNYA_MASTER_KEY;
  if (!key || !receivedHash) return false;
  const expected = createHash("sha512").update(key).digest("hex");
  return expected.toLowerCase() === receivedHash.toLowerCase();
}
