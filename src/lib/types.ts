export type Currency = "XOF" | "XAF";

export type DocumentType = "invoice" | "receipt" | "proforma";

export type InvoiceStatus = "draft" | "sent" | "paid" | "cancelled";
/** Status shown to users. "overdue" is derived, never stored. */
export type DisplayStatus = InvoiceStatus | "overdue";

export type PaymentMethod =
  | "wave"
  | "orange_money"
  | "moov_money"
  | "mtn_momo"
  | "card"
  | "bank_transfer"
  | "cash"
  | "other";

export type AggregatorProvider = "paydunya" | "cinetpay";
export type AggregatorMode = "sandbox" | "live";
export type OnlinePaymentChannel = "orange_money" | "wave" | "moov_money" | "card";

export interface AggregatorConfig {
  enabled: boolean;
  provider: AggregatorProvider;
  mode: AggregatorMode;
  channels: OnlinePaymentChannel[];
}

export interface PaymentDetails {
  wave?: string;
  orangeMoney?: string;
  moovMoney?: string;
  mtnMomo?: string;
  bankName?: string;
  iban?: string;
  aggregator?: AggregatorConfig;
}

export interface Organization {
  id: string;
  name: string;
  legalName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId: string; // NINEA / IFU / NCC
  rccm: string;
  logoUrl: string | null;
  currency: Currency;
  defaultTaxRate: number; // percent, e.g. 18
  invoicePrefix: string;
  paymentTermsDays: number;
  defaultNotes: string;
  paymentDetails: PaymentDetails;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface Client {
  id: string;
  name: string;
  contactName?: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId?: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number; // up to 2 decimals
  unitPrice: number; // integer FCFA
  taxRate: number; // percent
}

export type Discount = { type: "percent" | "amount"; value: number } | null;

export interface Payment {
  id: string;
  amount: number;
  paidOn: string;
  method: PaymentMethod;
  reference?: string;
}

export interface Invoice {
  id: string;
  documentType?: DocumentType;
  number: string;
  clientId: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  currency: Currency;
  items: InvoiceItem[];
  discount: Discount;
  payments: Payment[];
  notes: string;
  createdAt: string;
  sentAt?: string;
  paidAt?: string;
}
