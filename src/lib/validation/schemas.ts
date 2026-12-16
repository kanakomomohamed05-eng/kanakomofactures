import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide");

const hasAtMostTwoDecimals = (v: number) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6;

export const invoiceItemSchema = z.object({
  description: z.string().trim().min(1, "Désignation requise").max(200, "200 caractères maximum"),
  quantity: z
    .number({ error: "Quantité requise" })
    .positive("Doit être supérieure à 0")
    .max(1_000_000, "Quantité trop élevée")
    .refine(hasAtMostTwoDecimals, "2 décimales maximum"),
  unitPrice: z
    .number({ error: "Prix requis" })
    .int("Montant entier en FCFA")
    .min(0, "Ne peut pas être négatif")
    .max(10_000_000_000, "Montant trop élevé"),
  taxRate: z.number({ error: "Taux requis" }).min(0, "Min. 0 %").max(100, "Max. 100 %"),
});

export const invoiceFormSchema = z
  .object({
    documentType: z.enum(["invoice", "receipt", "proforma"]).optional(),
    clientId: z.string().min(1, "Sélectionnez un client"),
    issueDate: isoDate,
    dueDate: isoDate,
    items: z.array(invoiceItemSchema).min(1, "Ajoutez au moins un article").max(100),
    hasDiscount: z.boolean(),
    discountType: z.enum(["percent", "amount"]),
    discountValue: z.number({ error: "Valeur requise" }).min(0, "Ne peut pas être négative"),
    notes: z.string().max(1000, "1000 caractères maximum"),
  })
  .refine((v) => v.dueDate >= v.issueDate, {
    path: ["dueDate"],
    message: "L'échéance doit suivre la date d'émission",
  })
  .refine((v) => !v.hasDiscount || v.discountType !== "percent" || v.discountValue <= 100, {
    path: ["discountValue"],
    message: "Max. 100 %",
  });

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

export function toDiscount(v: Pick<InvoiceFormValues, "hasDiscount" | "discountType" | "discountValue">) {
  if (!v.hasDiscount || !(v.discountValue > 0)) return null;
  return { type: v.discountType, value: v.discountValue } as const;
}

export const clientFormSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(120),
  contactName: z.string().trim().max(120),
  email: z.union([z.literal(""), z.string().trim().email("Email invalide")]),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === "" || /^\+?[0-9\s().-]{6,}$/.test(v), "Numéro invalide"),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  country: z.string().trim().max(80),
  taxId: z.string().trim().max(60),
});

export type ClientFormValues = z.infer<typeof clientFormSchema>;

export const organizationFormSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(120),
  legalName: z.string().trim().max(160),
  email: z.union([z.literal(""), z.string().trim().email("Email invalide")]),
  phone: z.string().trim().max(30),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  country: z.string().trim().max(80),
  taxId: z.string().trim().max(60),
  rccm: z.string().trim().max(60),
  defaultTaxRate: z.number({ error: "Taux requis" }).min(0).max(100),
  invoicePrefix: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(
      z
        .string()
        .min(1, "Préfixe requis")
        .max(10)
        .regex(/^[A-Z0-9-]+$/, "Majuscules, chiffres et tirets"),
    ),
  paymentTermsDays: z.number({ error: "Délai requis" }).int().min(0).max(365),
  defaultNotes: z.string().max(1000),
  wave: z.string().trim().max(30),
  orangeMoney: z.string().trim().max(30),
  moovMoney: z.string().trim().max(30).optional(),
  mtnMomo: z.string().trim().max(30),
  bankName: z.string().trim().max(80),
  iban: z.string().trim().max(50),
  aggregatorEnabled: z.boolean().optional(),
  aggregatorProvider: z.enum(["paydunya", "cinetpay"]).optional(),
  aggregatorMode: z.enum(["sandbox", "live"]).optional(),
  aggregatorChannels: z.array(z.enum(["orange_money", "wave", "moov_money", "card"])).optional(),
});

export type OrganizationFormValues = z.infer<typeof organizationFormSchema>;
