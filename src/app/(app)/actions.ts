"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  changeInvoiceStatus,
  createClient,
  createInvoice,
  deleteClient,
  deleteInvoice,
  duplicateInvoice,
  recordInvoicePayment,
  savePaymentCredentials,
  updateClient,
  updateInvoice,
  updateOrganization,
} from "@/lib/data";
import {
  clientFormSchema,
  invoiceFormSchema,
  organizationFormSchema,
  toDiscount,
  type ClientFormValues,
  type InvoiceFormValues,
  type OrganizationFormValues,
} from "@/lib/validation/schemas";
import type { InvoiceStatus, PaymentMethod } from "@/lib/types";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function revalidateAll(invoiceId?: string, clientId?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/dashboard");
  revalidatePath("/invoices");
  revalidatePath("/invoices/new");
  revalidatePath("/clients");
  revalidatePath("/settings");
  if (invoiceId) revalidatePath(`/invoices/${invoiceId}`);
  if (clientId) revalidatePath(`/clients/${clientId}`);
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export async function saveInvoiceAction(
  values: InvoiceFormValues,
  intent: "draft" | "send",
  invoiceId?: string,
): Promise<ActionResult<{ id: string; number: string }>> {
  const parsed = invoiceFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const payload = {
    documentType: parsed.data.documentType ?? "invoice",
    clientId: parsed.data.clientId,
    issueDate: parsed.data.issueDate,
    dueDate: parsed.data.dueDate,
    items: parsed.data.items,
    discount: toDiscount(parsed.data),
    notes: parsed.data.notes,
    intent,
  };

  try {
    if (invoiceId) {
      const updated = await updateInvoice(invoiceId, payload);
      if (!updated) return { ok: false, error: "Facture introuvable" };
      revalidateAll(updated.id, updated.clientId);
      return { ok: true, data: { id: updated.id, number: updated.number } };
    }

    const created = await createInvoice(payload);
    revalidateAll(created.id, created.clientId);
    return { ok: true, data: { id: created.id, number: created.number } };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible d'enregistrer la facture") };
  }
}

const statusSchema = z.enum(["draft", "sent", "paid", "cancelled"]);

export async function changeInvoiceStatusAction(
  invoiceId: string,
  status: InvoiceStatus,
): Promise<ActionResult<{ id: string; status: InvoiceStatus; number: string }>> {
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, error: "Statut invalide" };

  try {
    const updated = await changeInvoiceStatus(invoiceId, parsed.data);
    if (!updated) return { ok: false, error: "Facture introuvable" };
    revalidateAll(updated.id, updated.clientId);
    return { ok: true, data: { id: updated.id, status: updated.status, number: updated.number } };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible de changer le statut") };
  }
}

const paymentSchema = z.object({
  amount: z.number().int("Montant entier en FCFA").positive("Montant supérieur à 0"),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),
  method: z.enum(["wave", "orange_money", "moov_money", "mtn_momo", "card", "bank_transfer", "cash", "other"]),
  reference: z.string().trim().max(80).optional(),
});

export async function recordPaymentAction(
  invoiceId: string,
  input: { amount: number; paidOn: string; method: PaymentMethod; reference?: string },
): Promise<ActionResult<{ id: string; status: InvoiceStatus }>> {
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Paiement invalide" };
  }

  try {
    const updated = await recordInvoicePayment(invoiceId, parsed.data);
    if (!updated) return { ok: false, error: "Facture introuvable" };
    revalidateAll(updated.id, updated.clientId);
    return { ok: true, data: { id: updated.id, status: updated.status } };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible d'enregistrer le paiement") };
  }
}

export async function duplicateInvoiceAction(invoiceId: string): Promise<ActionResult<{ id: string }>> {
  try {
    const copy = await duplicateInvoice(invoiceId);
    if (!copy) return { ok: false, error: "Facture introuvable" };
    revalidateAll(copy.id, copy.clientId);
    return { ok: true, data: { id: copy.id } };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible de dupliquer la facture") };
  }
}

export async function deleteInvoiceAction(invoiceId: string): Promise<ActionResult<null>> {
  try {
    const deleted = await deleteInvoice(invoiceId);
    if (!deleted) return { ok: false, error: "Facture introuvable" };
    revalidateAll(invoiceId);
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible de supprimer la facture") };
  }
}

export async function saveClientAction(
  values: ClientFormValues,
  clientId?: string,
): Promise<ActionResult<{ id: string; name: string }>> {
  const parsed = clientFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Données client invalides" };
  }

  const payload = {
    name: parsed.data.name,
    contactName: parsed.data.contactName || undefined,
    email: parsed.data.email,
    phone: parsed.data.phone,
    address: parsed.data.address,
    city: parsed.data.city,
    country: parsed.data.country,
    taxId: parsed.data.taxId || undefined,
  };

  try {
    if (clientId) {
      const updated = await updateClient(clientId, payload);
      if (!updated) return { ok: false, error: "Client introuvable" };
      revalidateAll(undefined, updated.id);
      return { ok: true, data: { id: updated.id, name: updated.name } };
    }

    const created = await createClient(payload);
    revalidateAll(undefined, created.id);
    return { ok: true, data: { id: created.id, name: created.name } };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible d'enregistrer le client") };
  }
}

export async function deleteClientAction(clientId: string): Promise<ActionResult<null>> {
  try {
    const deleted = await deleteClient(clientId);
    if (!deleted) return { ok: false, error: "Client introuvable" };
    revalidateAll(undefined, clientId);
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible de supprimer le client") };
  }
}

export async function saveOrganizationAction(
  values: OrganizationFormValues,
  logoUrl?: string | null,
): Promise<ActionResult<null>> {
  const parsed = organizationFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Paramètres invalides" };
  }

  try {
    await updateOrganization({
      name: parsed.data.name,
      legalName: parsed.data.legalName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      country: parsed.data.country,
      taxId: parsed.data.taxId,
      rccm: parsed.data.rccm,
      ...(logoUrl !== undefined ? { logoUrl } : {}),
      defaultTaxRate: parsed.data.defaultTaxRate,
      invoicePrefix: parsed.data.invoicePrefix,
      paymentTermsDays: parsed.data.paymentTermsDays,
      defaultNotes: parsed.data.defaultNotes,
      paymentDetails: {
        wave: parsed.data.wave || undefined,
        orangeMoney: parsed.data.orangeMoney || undefined,
        moovMoney: parsed.data.moovMoney || undefined,
        mtnMomo: parsed.data.mtnMomo || undefined,
        bankName: parsed.data.bankName || undefined,
        iban: parsed.data.iban || undefined,
        aggregator: {
          enabled: parsed.data.aggregatorEnabled ?? true,
          provider: parsed.data.aggregatorProvider ?? "paydunya",
          mode: parsed.data.aggregatorMode ?? "sandbox",
          channels:
            parsed.data.aggregatorChannels && parsed.data.aggregatorChannels.length > 0
              ? parsed.data.aggregatorChannels
              : ["orange_money", "wave", "moov_money", "card"],
        },
      },
    });
    revalidateAll();
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible d'enregistrer les paramètres") };
  }
}

const credentialsSchema = z.object({
  paydunyaMasterKey: z.string().trim().max(200).optional(),
  paydunyaPrivateKey: z.string().trim().max(200).optional(),
  paydunyaToken: z.string().trim().max(200).optional(),
  cinetpayApiKey: z.string().trim().max(200).optional(),
  cinetpaySiteId: z.string().trim().max(100).optional(),
});

export async function savePaymentCredentialsAction(
  input: z.infer<typeof credentialsSchema>,
): Promise<ActionResult<null>> {
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Format de clés API invalide" };
  }
  try {
    await savePaymentCredentials(parsed.data);
    revalidatePath("/settings");
    revalidatePath("/admin");
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Impossible d'enregistrer les clés API") };
  }
}
