import "server-only";
import { randomUUID } from "node:crypto";
import type { AggregatorMode, Currency, OnlinePaymentChannel } from "@/lib/types";
import type { AggregatorCheckoutResult } from "./paydunya";

export interface CinetpayCredentials {
  apiKey: string;
  siteId: string;
}

export interface CinetpayCheckoutInput {
  mode: AggregatorMode;
  credentials: CinetpayCredentials;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  currency: Currency;
  storeName: string;
  channel: OnlinePaymentChannel;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerCountry?: string;
  returnUrl: string;
  notifyUrl: string;
}

export function hasCinetpayCredentials(creds?: Partial<CinetpayCredentials>): boolean {
  const apiKey = creds?.apiKey || process.env.CINETPAY_API_KEY;
  const siteId = creds?.siteId || process.env.CINETPAY_SITE_ID;
  return Boolean(apiKey && siteId);
}

export async function createCinetpayCheckout(input: CinetpayCheckoutInput): Promise<AggregatorCheckoutResult> {
  const { apiKey, siteId } = input.credentials;

  if (!apiKey || !siteId) {
    throw new Error("Clés CinetPay manquantes (API Key, Site ID).");
  }

  const transactionId = `KNF-${input.invoiceId.slice(0, 8)}-${randomUUID().slice(0, 8)}`;
  const channels = input.channel === "card" ? "CREDIT_CARD" : "MOBILE_MONEY";
  const parts = (input.customerName || "Client").trim().split(/\s+/);
  const firstName = parts[0] || "Client";
  const lastName = parts.slice(1).join(" ") || firstName;

  const returnWithRef = `${input.returnUrl}${input.returnUrl.includes("?") ? "&" : "?"}ref=${encodeURIComponent(transactionId)}`;

  const payload = {
    apikey: apiKey,
    site_id: siteId,
    transaction_id: transactionId,
    amount: Math.round(input.amount),
    currency: input.currency,
    description: `Paiement ${input.invoiceNumber} - ${input.storeName}`,
    return_url: returnWithRef,
    notify_url: input.notifyUrl,
    channels,
    metadata: JSON.stringify({ invoice_id: input.invoiceId, channel: input.channel }),
    customer_name: firstName,
    customer_surname: lastName,
    customer_email: input.customerEmail || "client@kanakomo.app",
    customer_phone_number: input.customerPhone || "+22300000000",
    customer_country: input.customerCountry === "Mali" ? "ML" : "SN",
  };

  const res = await fetch("https://api-checkout.cinetpay.com/v2/payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await res.json()) as {
    code?: string;
    message?: string;
    description?: string;
    data?: { payment_url?: string; payment_token?: string };
  };

  if (!res.ok || data.code !== "201" || !data.data?.payment_url) {
    throw new Error(data.description || data.message || "Impossible d'initialiser le paiement CinetPay.");
  }

  return {
    checkoutUrl: data.data.payment_url,
    externalId: transactionId,
    simulated: false,
  };
}

export async function verifyCinetpayTransaction(
  transactionId: string,
  credentials?: Partial<CinetpayCredentials>,
): Promise<{
  accepted: boolean;
  amount: number;
  metadata?: { invoice_id?: string; channel?: string };
}> {
  const apiKey = credentials?.apiKey || process.env.CINETPAY_API_KEY;
  const siteId = credentials?.siteId || process.env.CINETPAY_SITE_ID;
  if (!apiKey || !siteId) {
    return { accepted: false, amount: 0 };
  }

  const res = await fetch("https://api-checkout.cinetpay.com/v2/payment/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apikey: apiKey, site_id: siteId, transaction_id: transactionId }),
    cache: "no-store",
  });

  const body = (await res.json()) as {
    code?: string;
    data?: { status?: string; amount?: number | string; metadata?: string };
  };

  let parsedMeta: { invoice_id?: string; channel?: string } | undefined;
  if (body.data?.metadata) {
    try {
      parsedMeta = JSON.parse(body.data.metadata) as { invoice_id?: string; channel?: string };
    } catch {
      parsedMeta = undefined;
    }
  }

  return {
    accepted: body.code === "00" && body.data?.status === "ACCEPTED",
    amount: Number(body.data?.amount ?? 0),
    metadata: parsedMeta,
  };
}
