/**
 * Data access layer backed by Supabase (Postgres + RLS + Storage).
 * Pages and Server Actions only talk to these functions.
 */
import "server-only";
import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import type {
  Client,
  Currency,
  Discount,
  DocumentType,
  Invoice,
  InvoiceItem,
  InvoiceStatus,
  Organization,
  Payment,
  PaymentDetails,
  PaymentMethod,
  UserProfile,
} from "@/lib/types";
import { computeInvoiceTotals, computeLineTotal, sumPayments } from "@/lib/invoice/calc";
import { todayISO } from "@/lib/format";
import { createClient as createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

// ---------------------------------------------------------------------------
// Internal DB row shapes & mappers
// ---------------------------------------------------------------------------

interface DbOrganizationRow {
  id: string;
  name: string;
  legal_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  tax_id: string;
  rccm: string;
  logo_path: string | null;
  currency: string;
  default_tax_rate: number | string;
  invoice_prefix: string;
  next_invoice_number: number;
  payment_terms_days: number;
  default_notes: string;
  payment_details: PaymentDetails | null;
  updated_at: string;
}

interface DbClientRow {
  id: string;
  organization_id: string;
  name: string;
  contact_name: string | null;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  tax_id: string | null;
  created_at: string;
}

interface DbInvoiceItemRow {
  id: string;
  invoice_id: string;
  position: number;
  description: string;
  quantity: number | string;
  unit_price: number | string;
  tax_rate: number | string;
  line_total: number | string;
}

interface DbPaymentRow {
  id: string;
  invoice_id: string;
  amount: number | string;
  paid_on: string;
  method: string;
  reference: string | null;
  created_at: string;
}

interface DbInvoiceRow {
  id: string;
  organization_id: string;
  client_id: string | null;
  document_type?: string | null;
  number: string;
  status: string;
  issue_date: string;
  due_date: string;
  currency: string;
  subtotal: number | string;
  discount_type: string | null;
  discount_value: number | string;
  discount_amount: number | string;
  tax_amount: number | string;
  total: number | string;
  amount_paid: number | string;
  notes: string;
  sent_at: string | null;
  paid_at: string | null;
  created_at: string;
  invoice_items?: DbInvoiceItemRow[];
  payments?: DbPaymentRow[];
}

function mapClient(row: DbClientRow): Client {
  return {
    id: row.id,
    name: row.name,
    contactName: row.contact_name ?? undefined,
    email: row.email ?? "",
    phone: row.phone ?? "",
    address: row.address ?? "",
    city: row.city ?? "",
    country: row.country ?? "Sénégal",
    taxId: row.tax_id ?? undefined,
    createdAt: row.created_at.slice(0, 10),
  };
}

function mapInvoiceItem(row: DbInvoiceItemRow): InvoiceItem {
  return {
    id: row.id,
    description: row.description,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    taxRate: Number(row.tax_rate),
  };
}

function mapPayment(row: DbPaymentRow): Payment {
  return {
    id: row.id,
    amount: Number(row.amount),
    paidOn: row.paid_on.slice(0, 10),
    method: row.method as PaymentMethod,
    reference: row.reference ?? undefined,
  };
}

function mapDiscount(type: string | null, value: number | string): Discount {
  const num = Number(value ?? 0);
  if ((type === "percent" || type === "amount") && num > 0) {
    return { type, value: num };
  }
  return null;
}

function mapDocumentType(value: string | null | undefined): DocumentType {
  if (value === "receipt" || value === "proforma") return value;
  return "invoice";
}

function mapInvoice(row: DbInvoiceRow): Invoice {
  const items = [...(row.invoice_items ?? [])]
    .sort((a, b) => a.position - b.position)
    .map(mapInvoiceItem);
  const payments = [...(row.payments ?? [])]
    .sort((a, b) => a.paid_on.localeCompare(b.paid_on) || a.created_at.localeCompare(b.created_at))
    .map(mapPayment);

  return {
    id: row.id,
    documentType: mapDocumentType(row.document_type),
    number: row.number,
    clientId: row.client_id ?? "",
    status: row.status as InvoiceStatus,
    issueDate: row.issue_date.slice(0, 10),
    dueDate: row.due_date.slice(0, 10),
    currency: (row.currency === "XAF" ? "XAF" : "XOF") as Currency,
    items,
    discount: mapDiscount(row.discount_type, row.discount_value),
    payments,
    notes: row.notes ?? "",
    createdAt: row.created_at,
    sentAt: row.sent_at ? row.sent_at.slice(0, 10) : undefined,
    paidAt: row.paid_at ? row.paid_at.slice(0, 10) : undefined,
  };
}

function resolveLogoUrl(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  logoPath: string | null,
  updatedAt: string,
): string | null {
  if (!logoPath) return null;
  if (logoPath.startsWith("http://") || logoPath.startsWith("https://") || logoPath.startsWith("data:")) {
    return logoPath;
  }
  const { data } = supabase.storage.from("logos").getPublicUrl(logoPath);
  const version = encodeURIComponent(updatedAt);
  return `${data.publicUrl}?v=${version}`;
}

function mapOrganization(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  row: DbOrganizationRow,
): Organization {
  return {
    id: row.id,
    name: row.name,
    legalName: row.legal_name ?? "",
    email: row.email ?? "",
    phone: row.phone ?? "",
    address: row.address ?? "",
    city: row.city ?? "",
    country: row.country ?? "Sénégal",
    taxId: row.tax_id ?? "",
    rccm: row.rccm ?? "",
    logoUrl: resolveLogoUrl(supabase, row.logo_path, row.updated_at),
    currency: (row.currency === "XAF" ? "XAF" : "XOF") as Currency,
    defaultTaxRate: Number(row.default_tax_rate ?? 18),
    invoicePrefix: row.invoice_prefix ?? "FAC",
    paymentTermsDays: Number(row.payment_terms_days ?? 30),
    defaultNotes: row.default_notes ?? "",
    paymentDetails: row.payment_details ?? {},
  };
}

// ---------------------------------------------------------------------------
// Authenticated context helper
// ---------------------------------------------------------------------------

async function getAuthContext() {
  noStore();
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase n'est pas configuré. Ajoutez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local.",
    );
  }

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Find the user's organization membership
  const { data: membership, error: memberError } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (memberError) {
    throw new Error(`Erreur de chargement de l'organisation : ${memberError.message}`);
  }

  let orgId = membership?.organization_id as string | undefined;

  if (!orgId) {
    const companyName =
      typeof user.user_metadata?.company_name === "string" && user.user_metadata.company_name.trim()
        ? user.user_metadata.company_name.trim()
        : "Mon Entreprise";

    const { data: createdOrgId, error: createOrgError } = await supabase.rpc("create_organization_for_user", {
      p_name: companyName,
      p_email: user.email ?? "",
    });

    if (createOrgError || !createdOrgId) {
      throw new Error(`Impossible d'initialiser l'entreprise : ${createOrgError?.message ?? "erreur inconnue"}`);
    }
    orgId = String(createdOrgId);
  }

  return { supabase, user, orgId };
}

async function allocateInvoiceNumber(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  orgId: string,
  documentType: DocumentType = "invoice",
): Promise<string> {
  const { data, error } = await supabase.rpc("next_invoice_number", {
    p_org_id: orgId,
    p_document_type: documentType,
  });
  if (error || !data) {
    throw new Error(`Impossible de générer le numéro de facture : ${error?.message ?? "erreur inconnue"}`);
  }
  return String(data);
}

// ---------------------------------------------------------------------------
// User & Organization
// ---------------------------------------------------------------------------

export async function getCurrentUser(): Promise<UserProfile> {
  const { supabase, user } = await getAuthContext();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  const metaName = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";
  const fullName = (profile?.full_name || metaName || user.email?.split("@")[0] || "Utilisateur").trim();

  return {
    id: user.id,
    fullName,
    email: user.email ?? "",
    phone: profile?.phone ?? "",
  };
}

export async function getOrganization(): Promise<Organization> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", orgId)
    .single();

  if (error || !data) {
    throw new Error(`Entreprise introuvable : ${error?.message ?? "erreur inconnue"}`);
  }

  return mapOrganization(supabase, data as DbOrganizationRow);
}

async function uploadDataUrlLogo(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  orgId: string,
  dataUrl: string,
): Promise<string> {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|svg\+xml));base64,(.+)$/i);
  if (!match) {
    throw new Error("Format d'image non supporté (PNG, JPEG, WebP ou SVG requis).");
  }
  const mime = match[1]!.toLowerCase() === "image/jpg" ? "image/jpeg" : match[1]!.toLowerCase();
  const base64 = match[2]!;
  const ext =
    mime === "image/png"
      ? "png"
      : mime === "image/jpeg"
        ? "jpg"
        : mime === "image/webp"
          ? "webp"
          : "svg";

  const buffer = Buffer.from(base64, "base64");
  const path = `${orgId}/logo.${ext}`;

  const { error } = await supabase.storage.from("logos").upload(path, buffer, {
    contentType: mime,
    upsert: true,
  });

  if (error) {
    throw new Error(`Échec de l'envoi du logo : ${error.message}`);
  }

  return path;
}

export async function updateOrganization(patch: Partial<Organization>): Promise<Organization> {
  const { supabase, orgId } = await getAuthContext();
  const { data: currentRow, error: fetchErr } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", orgId)
    .single();

  if (fetchErr || !currentRow) {
    throw new Error(`Entreprise introuvable : ${fetchErr?.message ?? "erreur inconnue"}`);
  }

  const existing = currentRow as DbOrganizationRow;
  let nextLogoPath: string | null | undefined = undefined;

  if (patch.logoUrl !== undefined) {
    if (patch.logoUrl === null) {
      if (existing.logo_path && !existing.logo_path.startsWith("http") && !existing.logo_path.startsWith("data:")) {
        await supabase.storage.from("logos").remove([existing.logo_path]);
      }
      nextLogoPath = null;
    } else if (patch.logoUrl.startsWith("data:")) {
      nextLogoPath = await uploadDataUrlLogo(supabase, orgId, patch.logoUrl);
    }
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (patch.name !== undefined) updatePayload.name = patch.name;
  if (patch.legalName !== undefined) updatePayload.legal_name = patch.legalName;
  if (patch.email !== undefined) updatePayload.email = patch.email;
  if (patch.phone !== undefined) updatePayload.phone = patch.phone;
  if (patch.address !== undefined) updatePayload.address = patch.address;
  if (patch.city !== undefined) updatePayload.city = patch.city;
  if (patch.country !== undefined) updatePayload.country = patch.country;
  if (patch.taxId !== undefined) updatePayload.tax_id = patch.taxId;
  if (patch.rccm !== undefined) updatePayload.rccm = patch.rccm;
  if (patch.currency !== undefined) updatePayload.currency = patch.currency;
  if (patch.defaultTaxRate !== undefined) updatePayload.default_tax_rate = patch.defaultTaxRate;
  if (patch.invoicePrefix !== undefined) updatePayload.invoice_prefix = patch.invoicePrefix;
  if (patch.paymentTermsDays !== undefined) updatePayload.payment_terms_days = patch.paymentTermsDays;
  if (patch.defaultNotes !== undefined) updatePayload.default_notes = patch.defaultNotes;
  if (nextLogoPath !== undefined) updatePayload.logo_path = nextLogoPath;
  if (patch.paymentDetails !== undefined) {
    updatePayload.payment_details = {
      ...(existing.payment_details ?? {}),
      ...patch.paymentDetails,
    };
  }

  const { data: updated, error: updateErr } = await supabase
    .from("organizations")
    .update(updatePayload)
    .eq("id", orgId)
    .select("*")
    .single();

  if (updateErr || !updated) {
    throw new Error(`Impossible d'enregistrer les paramètres : ${updateErr?.message ?? "erreur inconnue"}`);
  }

  return mapOrganization(supabase, updated as DbOrganizationRow);
}

// ---------------------------------------------------------------------------
// Clients
// ---------------------------------------------------------------------------

export async function listClients(): Promise<Client[]> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("organization_id", orgId)
    .is("archived_at", null)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Impossible de charger les clients : ${error.message}`);
  }

  return (data ?? []).map((row) => mapClient(row as DbClientRow));
}

export async function getClient(id: string): Promise<Client | null> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("organization_id", orgId)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return mapClient(data as DbClientRow);
}

export async function createClient(input: Omit<Client, "id" | "createdAt">): Promise<Client> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("clients")
    .insert({
      organization_id: orgId,
      name: input.name,
      contact_name: input.contactName ?? null,
      email: input.email ?? "",
      phone: input.phone ?? "",
      address: input.address ?? "",
      city: input.city ?? "",
      country: input.country || "Sénégal",
      tax_id: input.taxId ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Impossible de créer le client : ${error?.message ?? "erreur inconnue"}`);
  }

  return mapClient(data as DbClientRow);
}

export async function updateClient(
  id: string,
  input: Partial<Omit<Client, "id" | "createdAt">>,
): Promise<Client | null> {
  const { supabase, orgId } = await getAuthContext();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.name !== undefined) payload.name = input.name;
  if (input.contactName !== undefined) payload.contact_name = input.contactName || null;
  if (input.email !== undefined) payload.email = input.email;
  if (input.phone !== undefined) payload.phone = input.phone;
  if (input.address !== undefined) payload.address = input.address;
  if (input.city !== undefined) payload.city = input.city;
  if (input.country !== undefined) payload.country = input.country;
  if (input.taxId !== undefined) payload.tax_id = input.taxId || null;

  const { data, error } = await supabase
    .from("clients")
    .update(payload)
    .eq("organization_id", orgId)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Impossible de modifier le client : ${error.message}`);
  }
  return data ? mapClient(data as DbClientRow) : null;
}

export async function deleteClient(id: string): Promise<boolean> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("clients")
    .delete()
    .eq("organization_id", orgId)
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Impossible de supprimer le client : ${error.message}`);
  }
  return (data?.length ?? 0) > 0;
}

// ---------------------------------------------------------------------------
// Invoices & Payments
// ---------------------------------------------------------------------------

const INVOICE_SELECT = "*, invoice_items(*), payments(*)";

export async function listInvoices(): Promise<Invoice[]> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("invoices")
    .select(INVOICE_SELECT)
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false })
    .order("issue_date", { ascending: false });

  if (error) {
    throw new Error(`Impossible de charger les factures : ${error.message}`);
  }

  return (data ?? []).map((row) => mapInvoice(row as DbInvoiceRow));
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("invoices")
    .select(INVOICE_SELECT)
    .eq("organization_id", orgId)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return mapInvoice(data as DbInvoiceRow);
}

export async function createInvoice(input: {
  documentType?: DocumentType;
  clientId: string;
  issueDate: string;
  dueDate: string;
  items: { description: string; quantity: number; unitPrice: number; taxRate: number }[];
  discount: Invoice["discount"];
  notes: string;
  intent: "draft" | "send";
}): Promise<Invoice> {
  const { supabase, user, orgId } = await getAuthContext();
  const org = await getOrganization();
  const documentType: DocumentType = input.documentType ?? "invoice";
  const totals = computeInvoiceTotals(input.items, input.discount);
  const status: InvoiceStatus = input.intent === "send" ? "sent" : "draft";
  const number = status === "sent" ? await allocateInvoiceNumber(supabase, orgId, documentType) : "BROUILLON";

  const { data: created, error: invError } = await supabase
    .from("invoices")
    .insert({
      organization_id: orgId,
      client_id: input.clientId || null,
      document_type: documentType,
      number,
      status,
      issue_date: input.issueDate,
      due_date: input.dueDate,
      currency: org.currency,
      subtotal: totals.subtotal,
      discount_type: input.discount?.type ?? null,
      discount_value: input.discount?.value ?? 0,
      discount_amount: totals.discount,
      tax_amount: totals.tax,
      total: totals.total,
      amount_paid: 0,
      notes: input.notes,
      sent_at: status === "sent" ? new Date().toISOString() : null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (invError || !created) {
    throw new Error(`Impossible de créer la facture : ${invError?.message ?? "erreur inconnue"}`);
  }

  const itemRows = input.items.map((item, idx) => ({
    invoice_id: created.id,
    position: idx,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    tax_rate: item.taxRate,
    line_total: computeLineTotal(item.quantity, item.unitPrice),
  }));

  const { error: itemsError } = await supabase.from("invoice_items").insert(itemRows);
  if (itemsError) {
    // Clean up orphaned invoice row if line items fail
    await supabase.from("invoices").delete().eq("id", created.id);
    throw new Error(`Impossible d'enregistrer les lignes de facture : ${itemsError.message}`);
  }

  const full = await getInvoice(created.id);
  if (!full) {
    throw new Error("Facture créée mais introuvable lors de la relecture.");
  }
  return full;
}

export async function updateInvoice(
  id: string,
  input: {
    documentType?: DocumentType;
    clientId: string;
    issueDate: string;
    dueDate: string;
    items: { description: string; quantity: number; unitPrice: number; taxRate: number }[];
    discount: Invoice["discount"];
    notes: string;
    intent: "draft" | "send";
  },
): Promise<Invoice | null> {
  const { supabase, orgId } = await getAuthContext();
  const existing = await getInvoice(id);
  if (!existing) return null;

  const documentType: DocumentType = input.documentType ?? existing.documentType ?? "invoice";
  const totals = computeInvoiceTotals(input.items, input.discount);
  const shouldIssue = input.intent === "send" && existing.status === "draft";
  const nextStatus: InvoiceStatus = shouldIssue ? "sent" : existing.status;
  const nextNumber = shouldIssue ? await allocateInvoiceNumber(supabase, orgId, documentType) : existing.number;

  const { error: updateErr } = await supabase
    .from("invoices")
    .update({
      client_id: input.clientId || null,
      document_type: documentType,
      number: nextNumber,
      status: nextStatus,
      issue_date: input.issueDate,
      due_date: input.dueDate,
      subtotal: totals.subtotal,
      discount_type: input.discount?.type ?? null,
      discount_value: input.discount?.value ?? 0,
      discount_amount: totals.discount,
      tax_amount: totals.tax,
      total: totals.total,
      notes: input.notes,
      sent_at: shouldIssue ? new Date().toISOString() : existing.sentAt ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("organization_id", orgId)
    .eq("id", id);

  if (updateErr) {
    throw new Error(`Impossible de mettre à jour la facture : ${updateErr.message}`);
  }

  const { error: deleteItemsErr } = await supabase.from("invoice_items").delete().eq("invoice_id", id);
  if (deleteItemsErr) {
    throw new Error(`Impossible de mettre à jour les lignes : ${deleteItemsErr.message}`);
  }

  const itemRows = input.items.map((item, idx) => ({
    invoice_id: id,
    position: idx,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    tax_rate: item.taxRate,
    line_total: computeLineTotal(item.quantity, item.unitPrice),
  }));

  const { error: insertItemsErr } = await supabase.from("invoice_items").insert(itemRows);
  if (insertItemsErr) {
    throw new Error(`Impossible d'enregistrer les lignes : ${insertItemsErr.message}`);
  }

  return getInvoice(id);
}

export async function changeInvoiceStatus(id: string, nextStatus: InvoiceStatus): Promise<Invoice | null> {
  const { supabase, orgId } = await getAuthContext();
  const existing = await getInvoice(id);
  if (!existing) return null;

  const today = todayISO();
  let number = existing.number;
  if (existing.status === "draft" && (nextStatus === "sent" || nextStatus === "paid")) {
    number = await allocateInvoiceNumber(supabase, orgId, existing.documentType ?? "invoice");
  }

  if (nextStatus === "draft") {
    await supabase.from("payments").delete().eq("invoice_id", id);
    const { error } = await supabase
      .from("invoices")
      .update({
        number: "BROUILLON",
        status: "draft",
        amount_paid: 0,
        sent_at: null,
        paid_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("organization_id", orgId)
      .eq("id", id);
    if (error) throw new Error(`Impossible de changer le statut : ${error.message}`);
    return getInvoice(id);
  }

  if (nextStatus === "paid") {
    const { total } = computeInvoiceTotals(existing.items, existing.discount);
    const alreadyPaid = sumPayments(existing.payments);
    const remaining = Math.max(0, total - alreadyPaid);

    // Update number/status first so the payment trigger sees the issued invoice
    const { error: updErr } = await supabase
      .from("invoices")
      .update({
        number,
        status: "paid",
        sent_at: existing.sentAt ?? new Date().toISOString(),
        paid_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("organization_id", orgId)
      .eq("id", id);
    if (updErr) throw new Error(`Impossible de marquer la facture payée : ${updErr.message}`);

    if (remaining > 0) {
      const { error: payErr } = await supabase.from("payments").insert({
        invoice_id: id,
        amount: remaining,
        paid_on: today,
        method: "other",
        reference: "Marquée payée",
      });
      if (payErr) throw new Error(`Impossible d'enregistrer le règlement : ${payErr.message}`);
    }

    return getInvoice(id);
  }

  const { error } = await supabase
    .from("invoices")
    .update({
      number,
      status: nextStatus,
      sent_at: existing.sentAt ?? new Date().toISOString(),
      paid_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("organization_id", orgId)
    .eq("id", id);

  if (error) throw new Error(`Impossible de changer le statut : ${error.message}`);
  return getInvoice(id);
}

export async function recordInvoicePayment(
  id: string,
  payment: Omit<Payment, "id">,
): Promise<Invoice | null> {
  const { supabase, orgId } = await getAuthContext();
  const existing = await getInvoice(id);
  if (!existing) return null;

  // If still draft, issue it first so status transitions cleanly
  if (existing.status === "draft") {
    const number = await allocateInvoiceNumber(supabase, orgId, existing.documentType ?? "invoice");
    await supabase
      .from("invoices")
      .update({
        number,
        status: "sent",
        sent_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("organization_id", orgId)
      .eq("id", id);
  }

  const { error } = await supabase.from("payments").insert({
    invoice_id: id,
    amount: payment.amount,
    paid_on: payment.paidOn,
    method: payment.method,
    reference: payment.reference ?? null,
  });

  if (error) {
    throw new Error(`Impossible d'enregistrer le paiement : ${error.message}`);
  }

  return getInvoice(id);
}

export async function duplicateInvoice(id: string): Promise<Invoice | null> {
  const existing = await getInvoice(id);
  if (!existing) return null;

  const today = todayISO();
  const dueDate = existing.dueDate >= today ? existing.dueDate : today;

  return createInvoice({
    documentType: existing.documentType ?? "invoice",
    clientId: existing.clientId,
    issueDate: today,
    dueDate,
    items: existing.items.map(({ description, quantity, unitPrice, taxRate }) => ({
      description,
      quantity,
      unitPrice,
      taxRate,
    })),
    discount: existing.discount,
    notes: existing.notes,
    intent: "draft",
  });
}

export async function deleteInvoice(id: string): Promise<boolean> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("invoices")
    .delete()
    .eq("organization_id", orgId)
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Impossible de supprimer la facture : ${error.message}`);
  }
  return (data?.length ?? 0) > 0;
}

// ---------------------------------------------------------------------------
// Merchant Payment Credentials & Admin Monitoring
// ---------------------------------------------------------------------------

export interface PaymentCredentialsStatus {
  paydunyaConfigured: boolean;
  cinetpayConfigured: boolean;
  paydunyaFromEnv: boolean;
  cinetpayFromEnv: boolean;
}

export async function getPaymentCredentialsStatus(): Promise<PaymentCredentialsStatus> {
  const { supabase, orgId } = await getAuthContext();
  const { data } = await supabase
    .from("organization_payment_credentials")
    .select("paydunya_master_key, paydunya_private_key, paydunya_token, cinetpay_api_key, cinetpay_site_id")
    .eq("organization_id", orgId)
    .maybeSingle();

  const paydunyaFromOrg = Boolean(
    data?.paydunya_master_key && data?.paydunya_private_key && data?.paydunya_token,
  );
  const cinetpayFromOrg = Boolean(data?.cinetpay_api_key && data?.cinetpay_site_id);
  const paydunyaFromEnv = Boolean(
    process.env.PAYDUNYA_MASTER_KEY && process.env.PAYDUNYA_PRIVATE_KEY && process.env.PAYDUNYA_TOKEN,
  );
  const cinetpayFromEnv = Boolean(process.env.CINETPAY_API_KEY && process.env.CINETPAY_SITE_ID);

  return {
    paydunyaConfigured: paydunyaFromOrg || paydunyaFromEnv,
    cinetpayConfigured: cinetpayFromOrg || cinetpayFromEnv,
    paydunyaFromEnv: !paydunyaFromOrg && paydunyaFromEnv,
    cinetpayFromEnv: !cinetpayFromOrg && cinetpayFromEnv,
  };
}

export async function savePaymentCredentials(input: {
  paydunyaMasterKey?: string;
  paydunyaPrivateKey?: string;
  paydunyaToken?: string;
  cinetpayApiKey?: string;
  cinetpaySiteId?: string;
}): Promise<void> {
  const { supabase, orgId } = await getAuthContext();
  const { data: existing } = await supabase
    .from("organization_payment_credentials")
    .select("*")
    .eq("organization_id", orgId)
    .maybeSingle();

  const payload = {
    organization_id: orgId,
    paydunya_master_key: input.paydunyaMasterKey?.trim() || existing?.paydunya_master_key || "",
    paydunya_private_key: input.paydunyaPrivateKey?.trim() || existing?.paydunya_private_key || "",
    paydunya_token: input.paydunyaToken?.trim() || existing?.paydunya_token || "",
    cinetpay_api_key: input.cinetpayApiKey?.trim() || existing?.cinetpay_api_key || "",
    cinetpay_site_id: input.cinetpaySiteId?.trim() || existing?.cinetpay_site_id || "",
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("organization_payment_credentials")
    .upsert(payload, { onConflict: "organization_id" });

  if (error) {
    throw new Error(`Impossible d'enregistrer les clés API : ${error.message}`);
  }
}

export interface PaymentSessionRecord {
  id: string;
  invoiceId: string;
  provider: "paydunya" | "cinetpay";
  channel: "orange_money" | "wave" | "moov_money" | "card" | "all";
  externalId: string;
  amount: number;
  currency: Currency;
  status: "pending" | "completed" | "failed" | "cancelled";
  createdAt: string;
}

export async function listPaymentSessions(): Promise<PaymentSessionRecord[]> {
  const { supabase, orgId } = await getAuthContext();
  const { data, error } = await supabase
    .from("payment_sessions")
    .select("id, invoice_id, provider, channel, external_id, amount, currency, status, created_at")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return [];

  return (data ?? []).map((r) => ({
    id: r.id,
    invoiceId: r.invoice_id,
    provider: r.provider as "paydunya" | "cinetpay",
    channel: r.channel as PaymentSessionRecord["channel"],
    externalId: r.external_id,
    amount: Number(r.amount),
    currency: (r.currency === "XAF" ? "XAF" : "XOF") as Currency,
    status: r.status as PaymentSessionRecord["status"],
    createdAt: r.created_at,
  }));
}

export interface OrgMemberRecord {
  userId: string;
  role: "owner" | "member";
  fullName: string;
  createdAt: string;
}

export async function listOrganizationMembers(): Promise<OrgMemberRecord[]> {
  const { supabase, orgId } = await getAuthContext();
  const { data: members } = await supabase
    .from("organization_members")
    .select("user_id, role, created_at")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: true });

  if (!members || members.length === 0) return [];

  const userIds = members.map((m) => m.user_id);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", userIds);

  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return members.map((m) => ({
    userId: m.user_id,
    role: m.role as "owner" | "member",
    fullName: nameById.get(m.user_id) || "Utilisateur",
    createdAt: m.created_at,
  }));
}
