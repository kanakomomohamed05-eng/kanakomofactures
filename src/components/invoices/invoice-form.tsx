"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useFieldArray, useForm, useWatch, type Control, type UseFormRegister, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coins,
  Download,
  FileText,
  Hash,
  Layers,
  Package,
  Percent,
  Plus,
  Save,
  Trash2,
  UserRound,
} from "lucide-react";
import { Avatar, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/card";
import { SegmentedControl, Toggle } from "@/components/ui/controls";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { Dropdown } from "@/components/ui/dropdown";
import { TextAreaField, TextField } from "@/components/ui/field";
import { InvoicePreview } from "@/components/invoices/invoice-preview";
import { computeInvoiceTotals, computeLineTotal } from "@/lib/invoice/calc";
import { downloadInvoice } from "@/lib/invoice/download";
import { addDays, formatFCFA } from "@/lib/format";
import {
  DOCUMENT_TYPE_HEADINGS,
  DOCUMENT_TYPE_LABELS,
  documentPrefixForType,
} from "@/lib/labels";
import { invoiceFormSchema, toDiscount, type InvoiceFormValues } from "@/lib/validation/schemas";
import type { Client, DocumentType, Organization } from "@/lib/types";
import { saveInvoiceAction } from "@/app/(app)/actions";
import { cn } from "@/lib/utils";

interface InvoiceFormProps {
  organization: Organization;
  clients: Client[];
  provisionalNumber: string;
  defaultValues: InvoiceFormValues;
  mode: "create" | "edit";
  invoiceId?: string;
}

export function InvoiceForm({ organization, clients, provisionalNumber, defaultValues, mode, invoiceId }: InvoiceFormProps) {
  const router = useRouter();
  const [showPreview, setShowPreview] = useState(true);

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues,
    mode: "onTouched",
  });
  const { register, control, handleSubmit, setValue, getFieldState, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const values = useWatch({ control }) as InvoiceFormValues;

  const documentType: DocumentType = values.documentType ?? "invoice";
  const effectiveNumber =
    mode === "create" || provisionalNumber.startsWith(`${organization.invoicePrefix}-`)
      ? provisionalNumber.replace(/^[^-]+(?=-)/, documentPrefixForType(documentType, organization.invoicePrefix))
      : provisionalNumber;
  const docLabel = DOCUMENT_TYPE_LABELS[documentType];

  const items = (values.items ?? []).map((i) => ({
    description: i?.description ?? "",
    quantity: Number.isFinite(i?.quantity) ? i.quantity : 0,
    unitPrice: Number.isFinite(i?.unitPrice) ? i.unitPrice : 0,
    taxRate: Number.isFinite(i?.taxRate) ? i.taxRate : 0,
  }));
  const discount = toDiscount(values);
  const totals = computeInvoiceTotals(items, discount);
  const selectedClient = clients.find((c) => c.id === values.clientId) ?? null;

  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const savedIdRef = useRef<string | undefined>(invoiceId);
  const [createdInvoice, setCreatedInvoice] = useState<{
    id: string;
    number: string;
    intent: "draft" | "send";
    total: number;
    clientName: string;
    wasUpdate: boolean;
  } | null>(null);

  const submit = (intent: "draft" | "send") =>
    handleSubmit(
      async (formValues) => {
        if (pendingRef.current) return;
        pendingRef.current = true;
        setPending(true);
        try {
          const existingId = savedIdRef.current;
          const res = await saveInvoiceAction(formValues, intent, existingId);
          if (!res.ok) {
            toast.error(res.error);
            return;
          }
          savedIdRef.current = res.data.id;
          if (mode === "edit") {
            toast.success("Facture mise à jour", {
              description: `${res.data.number} · ${formatFCFA(totals.total)}`,
            });
            router.push(`/invoices/${res.data.id}`);
            router.refresh();
            return;
          }
          router.refresh();
          setCreatedInvoice({
            id: res.data.id,
            number: res.data.number,
            intent,
            total: totals.total,
            clientName: selectedClient?.name ?? "Client",
            wasUpdate: !!existingId,
          });
        } finally {
          pendingRef.current = false;
          setPending(false);
        }
      },
      () => toast.error("Vérifiez les champs en rouge"),
    );

  const actions = (
    <>
      <Button variant="secondary" onClick={submit("draft")} disabled={pending || formState.isSubmitting}>
        <Save />
        {mode === "edit" ? "Enregistrer" : "Brouillon"}
      </Button>
      <Button onClick={submit("send")} disabled={pending || formState.isSubmitting}>
        <CheckCircle2 />
        {mode === "edit"
          ? "Enregistrer et émettre"
          : documentType === "receipt"
            ? "Créer le reçu"
            : documentType === "proforma"
              ? "Créer la proforma"
              : "Créer la facture"}
      </Button>
    </>
  );

  return (
    <div className={cn("grid min-h-full", showPreview && "xl:grid-cols-2")}>
      {/* ---------- Form ---------- */}
      <form
        noValidate
        onSubmit={(e) => e.preventDefault()}
        className={cn("min-w-0 px-4 py-5 sm:px-8 sm:py-6", showPreview && "xl:border-r xl:border-line")}
      >
        <nav aria-label="Fil d'Ariane" className="mb-4 flex items-center gap-1.5 text-sm text-gray-500">
          <Link href="/invoices" className="hover:text-gray-900">
            Factures
          </Link>
          <ChevronRight className="size-4" />
          <span className="font-medium text-gray-900">{mode === "edit" ? "Modifier le brouillon" : "Nouvelle facture"}</span>
        </nav>

        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              {mode === "edit"
                ? `Modifier (${docLabel.toLowerCase()})`
                : documentType === "receipt"
                  ? "Créer un reçu"
                  : documentType === "proforma"
                    ? "Créer une facture proforma"
                    : "Créer une facture"}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {documentType === "receipt"
                ? "Émettez un reçu de paiement clair en FCFA."
                : documentType === "proforma"
                  ? "Préparez une facture proforma / devis détaillé pour votre client."
                  : "Créez une facture et envoyez-la en quelques secondes."}
            </p>
          </div>
          <label className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-neutral-800">
            Afficher l&apos;aperçu
            <Toggle checked={showPreview} onChange={setShowPreview} label="Afficher l'aperçu" />
          </label>
        </div>

        <div className={cn("mb-6 flex flex-wrap gap-2", showPreview && "xl:hidden")}>{actions}</div>

        <SegmentedControl
          className="mb-7"
          value={documentType}
          onChange={(next) => setValue("documentType", next, { shouldValidate: true, shouldDirty: true })}
          options={[
            { value: "invoice", label: "Facture" },
            { value: "receipt", label: "Reçu" },
            { value: "proforma", label: "Facture proforma" },
          ]}
        />

        <SectionTitle className="mb-4">Informations · {DOCUMENT_TYPE_HEADINGS[documentType]}</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Dropdown
              label="Client"
              required
              searchable
              searchPlaceholder="Rechercher un client…"
              placeholder="Sélectionner un client"
              icon={<UserRound />}
              value={values.clientId ?? ""}
              onChange={(val) => setValue("clientId", val, { shouldValidate: true, shouldDirty: true })}
              error={formState.errors.clientId?.message}
              options={clients.map((c) => ({
                value: c.id,
                label: c.name,
                sublabel: [c.city, c.country].filter(Boolean).join(", "),
                leading: <Avatar name={c.name} size="sm" />,
              }))}
            />
            <Link href="/clients?new=1" className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900">
              <Plus className="size-3" /> Nouveau client
            </Link>
          </div>
          <TextField
            label="Numéro du document"
            icon={<Hash />}
            value={effectiveNumber}
            readOnly
            disabled
            name="number"
            hint="Attribué définitivement à l'envoi"
          />
          <DatePicker
            label="Date d'émission"
            required
            value={values.issueDate ?? ""}
            error={formState.errors.issueDate?.message}
            onChange={(v) => {
              setValue("issueDate", v, { shouldValidate: true, shouldDirty: true });
              if (v && !getFieldState("dueDate").isDirty) {
                setValue("dueDate", addDays(v, organization.paymentTermsDays), { shouldValidate: true });
              }
            }}
          />
          <DatePicker
            label={
              documentType === "receipt"
                ? "Date de règlement"
                : documentType === "proforma"
                  ? "Valable jusqu'au"
                  : "Date d'échéance"
            }
            required
            value={values.dueDate ?? ""}
            min={values.issueDate || undefined}
            error={formState.errors.dueDate?.message}
            hint={`Délai par défaut : ${organization.paymentTermsDays} jours`}
            onChange={(v) => setValue("dueDate", v, { shouldValidate: true, shouldDirty: true })}
          />
        </div>

        <hr className="my-7 border-line" />

        <SectionTitle className="mb-4">Articles / Prestations</SectionTitle>
        <TextField
          label="Devise"
          required
          icon={<Coins />}
          value={organization.currency === "XOF" ? "Franc CFA — BCEAO (XOF)" : "Franc CFA — BEAC (XAF)"}
          readOnly
          name="currency"
          className="mb-4"
        />

        <div className="space-y-3">
          {fields.map((field, index) => (
            <LineItemCard
              key={field.id}
              index={index}
              control={control}
              register={register}
              errors={formState.errors}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
            />
          ))}
        </div>
        {formState.errors.items?.root?.message && (
          <p className="mt-2 text-xs text-red-600">{formState.errors.items.root.message}</p>
        )}

        <button
          type="button"
          onClick={() =>
            append({ description: "", quantity: 1, unitPrice: 0, taxRate: organization.defaultTaxRate }, { shouldFocus: true })
          }
          className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-300 bg-neutral-50/70 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:bg-neutral-100/70 hover:text-neutral-900"
        >
          <Plus className="size-4" />
          Ajouter un article
        </button>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-800">
            <input type="checkbox" className="size-4 rounded accent-neutral-900" {...register("hasDiscount")} />
            Ajouter une remise
          </label>
          {values.hasDiscount && (
            <div className="grid w-full grid-cols-1 gap-3 sm:flex sm:w-auto">
              <Dropdown
                label="Type"
                className="w-full sm:w-40"
                value={values.discountType ?? "percent"}
                onChange={(v) => setValue("discountType", v as "percent" | "amount", { shouldValidate: true })}
                options={[
                  { value: "percent", label: "Pourcentage" },
                  { value: "amount", label: "Montant fixe" },
                ]}
              />
              <TextField
                label={values.discountType === "percent" ? "Remise (%)" : "Remise (FCFA)"}
                type="number"
                inputMode="decimal"
                min={0}
                step={values.discountType === "percent" ? 0.5 : 1}
                className="w-full sm:w-40"
                error={formState.errors.discountValue?.message}
                {...register("discountValue", { valueAsNumber: true })}
              />
            </div>
          )}
        </div>

        <TextAreaField
          label="Note pour le client"
          className="mt-6"
          placeholder="Conditions, remerciements, informations de livraison…"
          error={formState.errors.notes?.message}
          {...register("notes")}
        />

        <dl className="mt-6 space-y-2 rounded-xl border border-line bg-gray-50/60 p-4 text-sm tabular">
          <div className="flex justify-between text-gray-600">
            <dt>Sous-total HT</dt>
            <dd>{formatFCFA(totals.subtotal)}</dd>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-gray-600">
              <dt>Remise</dt>
              <dd>−{formatFCFA(totals.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <dt>TVA</dt>
            <dd>{formatFCFA(totals.tax)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-gray-900">
            <dt>Total TTC</dt>
            <dd>{formatFCFA(totals.total)}</dd>
          </div>
        </dl>
      </form>

      {/* ---------- Live preview ---------- */}
      {showPreview && (
        <section aria-label="Aperçu de la facture" className="min-w-0 border-t border-line bg-gray-50/70 xl:border-t-0 xl:rounded-r-2xl">
          <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white/90 px-5 py-4 backdrop-blur sm:px-8 xl:rounded-tr-2xl">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-semibold text-gray-900">Aperçu</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => downloadInvoice({ invoiceId: savedIdRef.current, invoiceNumber: effectiveNumber })}
              >
                <Download />
                Télécharger PDF
              </Button>
            </div>
            <div className="hidden gap-2 xl:flex">{actions}</div>
          </div>
          <div className="px-4 py-8 sm:px-8">
            <InvoicePreview
              organization={organization}
              client={selectedClient}
              data={{
                documentType,
                number: effectiveNumber,
                issueDate: values.issueDate,
                dueDate: values.dueDate,
                items,
                discount,
                notes: values.notes ?? "",
              }}
            />
          </div>
        </section>
      )}

      {/* Post-creation success modal (flat Notion style) */}
      <Dialog
        open={!!createdInvoice}
        onClose={() => setCreatedInvoice(null)}
        title={
          createdInvoice?.wasUpdate
            ? "Facture mise à jour"
            : createdInvoice?.intent === "draft"
              ? "Brouillon sauvegardé"
              : "Facture créée avec succès"
        }
        description="Votre facture a été enregistrée et apparaît maintenant dans votre liste et votre tableau de bord."
        className="max-w-md"
      >
        {createdInvoice && (
          <div className="space-y-5">
            <div className="rounded-lg border border-line bg-canvas p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-800">
                    <CheckCircle2 className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {createdInvoice.intent === "draft" ? "Brouillon" : createdInvoice.number}
                    </p>
                    <p className="truncate text-xs text-neutral-500">{createdInvoice.clientName}</p>
                  </div>
                </div>
                <StatusBadge status={createdInvoice.intent === "draft" ? "draft" : "sent"} className="shrink-0" />
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3 text-sm tabular">
                <span className="text-neutral-500">Montant TTC</span>
                <span className="text-base font-semibold text-neutral-900">
                  {formatFCFA(createdInvoice.total)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                className="w-full"
                onClick={() => {
                  const id = createdInvoice.id;
                  const num = createdInvoice.intent === "draft" ? `brouillon-${id}` : createdInvoice.number;
                  downloadInvoice({ invoiceId: id, invoiceNumber: num });
                  setCreatedInvoice(null);
                  router.push(`/invoices/${id}`);
                  router.refresh();
                }}
              >
                <Download />
                Télécharger PDF
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setCreatedInvoice(null);
                  router.push("/invoices");
                  router.refresh();
                }}
              >
                <FileText />
                Retourner aux factures
              </Button>
              <button
                type="button"
                onClick={() => {
                  const id = createdInvoice.id;
                  setCreatedInvoice(null);
                  router.push(`/invoices/${id}`);
                  router.refresh();
                }}
                className="mt-1 text-center text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-900"
              >
                Voir le détail de la facture →
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function LineItemCard({
  index,
  control,
  register,
  errors,
  canRemove,
  onRemove,
}: {
  index: number;
  control: Control<InvoiceFormValues>;
  register: UseFormRegister<InvoiceFormValues>;
  errors: FieldErrors<InvoiceFormValues>;
  canRemove: boolean;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(true);
  const item = useWatch({ control, name: `items.${index}` });
  const itemErrors = errors.items?.[index];
  const lineTotal = computeLineTotal(item?.quantity || 0, item?.unitPrice || 0);

  return (
    <div className={cn("rounded-xl border bg-white", itemErrors ? "border-red-200" : "border-line")}>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-medium text-gray-900"
          aria-expanded={open}
        >
          <span className="shrink-0">Article {index + 1}</span>
          {!open && (
            <span className="truncate font-normal text-gray-500">
              · {item?.description || "Sans désignation"} · {formatFCFA(lineTotal)}
            </span>
          )}
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            aria-label={`Supprimer l'article ${index + 1}`}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-30"
          >
            <Trash2 className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Replier" : "Déplier"}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      <div className={cn("space-y-3 px-4 pb-4", !open && "hidden")}>
        <TextField
          label="Désignation"
          icon={<Package />}
          placeholder="Ex. Création de site web"
          error={itemErrors?.description?.message}
          {...register(`items.${index}.description`)}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1.6fr]">
          <TextField
            label="Qté"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            icon={<Layers />}
            error={itemErrors?.quantity?.message}
            {...register(`items.${index}.quantity`, { valueAsNumber: true })}
          />
          <TextField
            label="TVA (%)"
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="any"
            icon={<Percent />}
            error={itemErrors?.taxRate?.message}
            {...register(`items.${index}.taxRate`, { valueAsNumber: true })}
          />
          <TextField
            label="Prix unitaire (FCFA)"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            icon={<Coins />}
            className="col-span-2 sm:col-span-1"
            error={itemErrors?.unitPrice?.message}
            {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
          />
        </div>
        <p className="text-right text-xs text-gray-500">
          Montant HT : <span className="font-semibold text-gray-900 tabular">{formatFCFA(lineTotal)}</span>
        </p>
      </div>
    </div>
  );
}
