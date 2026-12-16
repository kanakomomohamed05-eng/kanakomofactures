import type { AggregatorProvider, DocumentType, OnlinePaymentChannel, PaymentMethod } from "@/lib/types";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  orange_money: "Orange Money",
  wave: "Wave",
  moov_money: "Moov Money (Mobicash)",
  card: "Carte Visa / Mastercard",
  mtn_momo: "MTN Mobile Money",
  bank_transfer: "Virement bancaire",
  cash: "Espèces",
  other: "Autre",
};

export const AGGREGATOR_LABELS: Record<AggregatorProvider, string> = {
  paydunya: "PayDunya",
  cinetpay: "CinetPay",
};

export const ONLINE_CHANNEL_META: Record<
  OnlinePaymentChannel,
  { label: string; shortLabel: string; description: string; requiresPhone: boolean }
> = {
  orange_money: {
    label: "Orange Money",
    shortLabel: "Orange Money",
    description: "Orange Money Mali & UEMOA",
    requiresPhone: true,
  },
  wave: {
    label: "Wave",
    shortLabel: "Wave",
    description: "Paiement mobile instantané Wave",
    requiresPhone: true,
  },
  moov_money: {
    label: "Moov Money (Mobicash)",
    shortLabel: "Moov Money",
    description: "Moov Africa Mali (ex-Mobicash)",
    requiresPhone: true,
  },
  card: {
    label: "Carte bancaire",
    shortLabel: "Visa / Mastercard",
    description: "Visa & Mastercard (3D Secure)",
    requiresPhone: false,
  },
};

export const ALL_ONLINE_CHANNELS: OnlinePaymentChannel[] = ["orange_money", "wave", "moov_money", "card"];

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  invoice: "Facture",
  receipt: "Reçu",
  proforma: "Facture proforma",
};

export const DOCUMENT_TYPE_SHORT_LABELS: Record<DocumentType, string> = {
  invoice: "Facture",
  receipt: "Reçu",
  proforma: "Proforma",
};

export const DOCUMENT_TYPE_HEADINGS: Record<DocumentType, string> = {
  invoice: "FACTURE",
  receipt: "REÇU",
  proforma: "FACTURE PROFORMA",
};

export function documentPrefixForType(type: DocumentType, orgPrefix: string): string {
  if (type === "receipt") return "REC";
  if (type === "proforma") return "PRO";
  return orgPrefix;
}
