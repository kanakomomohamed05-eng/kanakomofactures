import "server-only";
import type { AggregatorMode, AggregatorProvider, Currency, OnlinePaymentChannel } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import {
  createPaydunyaCheckout,
  hasPaydunyaCredentials,
  type AggregatorCheckoutResult,
  type PaydunyaCredentials,
} from "./paydunya";
import { createCinetpayCheckout, hasCinetpayCredentials, type CinetpayCredentials } from "./cinetpay";

export interface ResolvedCredentials {
  paydunya: PaydunyaCredentials;
  cinetpay: CinetpayCredentials;
}

export interface UnifiedCheckoutInput {
  provider: AggregatorProvider;
  mode: AggregatorMode;
  credentials: ResolvedCredentials;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  currency: Currency;
  storeName: string;
  storePhone?: string;
  channel: OnlinePaymentChannel;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerCountry?: string;
  origin: string;
}

/**
 * Resolves payment aggregator credentials for a specific invoice:
 * 1) Merchant's own credentials stored in `organization_payment_credentials` (so money lands on their own account)
 * 2) Platform fallback from `.env.local` if merchant hasn't set custom keys.
 */
export async function resolveInvoiceCredentials(
  invoiceId: string,
  supabase = createClient(),
): Promise<ResolvedCredentials> {
  const { data } = await supabase.rpc("get_invoice_aggregator_credentials", {
    p_invoice_id: invoiceId,
  });

  const orgCreds = (data ?? {}) as {
    paydunyaMasterKey?: string;
    paydunyaPrivateKey?: string;
    paydunyaToken?: string;
    cinetpayApiKey?: string;
    cinetpaySiteId?: string;
  };

  return {
    paydunya: {
      masterKey: orgCreds.paydunyaMasterKey?.trim() || process.env.PAYDUNYA_MASTER_KEY || "",
      privateKey: orgCreds.paydunyaPrivateKey?.trim() || process.env.PAYDUNYA_PRIVATE_KEY || "",
      token: orgCreds.paydunyaToken?.trim() || process.env.PAYDUNYA_TOKEN || "",
    },
    cinetpay: {
      apiKey: orgCreds.cinetpayApiKey?.trim() || process.env.CINETPAY_API_KEY || "",
      siteId: orgCreds.cinetpaySiteId?.trim() || process.env.CINETPAY_SITE_ID || "",
    },
  };
}

export function isProviderConfigured(provider: AggregatorProvider, creds?: ResolvedCredentials): boolean {
  return provider === "paydunya"
    ? hasPaydunyaCredentials(creds?.paydunya)
    : hasCinetpayCredentials(creds?.cinetpay);
}

export async function createAggregatorCheckout(input: UnifiedCheckoutInput): Promise<AggregatorCheckoutResult> {
  const returnUrl = `${input.origin}/pay/${input.invoiceId}?status=success&provider=${input.provider}`;
  const cancelUrl = `${input.origin}/pay/${input.invoiceId}?status=cancelled`;

  if (input.provider === "paydunya") {
    return createPaydunyaCheckout({
      mode: input.mode,
      credentials: input.credentials.paydunya,
      invoiceId: input.invoiceId,
      invoiceNumber: input.invoiceNumber,
      amount: input.amount,
      storeName: input.storeName,
      storePhone: input.storePhone,
      channel: input.channel,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      returnUrl,
      cancelUrl,
      callbackUrl: `${input.origin}/api/payments/webhook/paydunya`,
    });
  }

  return createCinetpayCheckout({
    mode: input.mode,
    credentials: input.credentials.cinetpay,
    invoiceId: input.invoiceId,
    invoiceNumber: input.invoiceNumber,
    amount: input.amount,
    currency: input.currency,
    storeName: input.storeName,
    channel: input.channel,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerPhone: input.customerPhone,
    customerCountry: input.customerCountry,
    returnUrl,
    notifyUrl: `${input.origin}/api/payments/webhook/cinetpay`,
  });
}
