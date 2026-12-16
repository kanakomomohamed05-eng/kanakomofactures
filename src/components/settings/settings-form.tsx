"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  Hash,
  ImagePlus,
  KeyRound,
  Mail,
  MapPin,
  Percent,
  Phone,
  Receipt,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  UserRound,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SegmentedControl, Toggle } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import { TextAreaField, TextField } from "@/components/ui/field";
import { AggregatorBadge, PaymentMethodIcon } from "@/components/payments/payment-icons";
import { saveOrganizationAction, savePaymentCredentialsAction } from "@/app/(app)/actions";
import { ALL_ONLINE_CHANNELS, ONLINE_CHANNEL_META } from "@/lib/labels";
import type { PaymentCredentialsStatus } from "@/lib/data";
import { organizationFormSchema, type OrganizationFormValues } from "@/lib/validation/schemas";
import type { AggregatorMode, AggregatorProvider, OnlinePaymentChannel, Organization, UserProfile } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

type SettingsSection = "company" | "billing" | "payments" | "account";

const SECTIONS: { id: SettingsSection; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "company", label: "Entreprise", description: "Logo, coordonnées et identifiants", icon: Building2 },
  { id: "billing", label: "Facturation", description: "Préfixe, TVA 18 % et mentions", icon: FileText },
  { id: "payments", label: "Paiements", description: "Wave, Orange Money et banque", icon: Wallet },
  { id: "account", label: "Compte", description: "Profil et session", icon: UserRound },
];

export function SettingsForm({
  organization: org,
  user,
  credentialsStatus,
}: {
  organization: Organization;
  user: UserProfile;
  credentialsStatus: PaymentCredentialsStatus;
}) {
  const router = useRouter();
  const [section, setSection] = useState<SettingsSection>("company");
  const [logoPreview, setLogoPreview] = useState<string | null>(org.logoUrl);
  const [logoChanged, setLogoChanged] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Merchant API keys (never pre-filled from server for security; only write-only inputs)
  const [paydunyaMasterKey, setPaydunyaMasterKey] = useState("");
  const [paydunyaPrivateKey, setPaydunyaPrivateKey] = useState("");
  const [paydunyaToken, setPaydunyaToken] = useState("");
  const [cinetpayApiKey, setCinetpayApiKey] = useState("");
  const [cinetpaySiteId, setCinetpaySiteId] = useState("");
  const [savingKeys, setSavingKeys] = useState(false);
  const [credsStatus, setCredsStatus] = useState(credentialsStatus);

  const handleSaveCredentials = async () => {
    const hasAny =
      paydunyaMasterKey.trim() ||
      paydunyaPrivateKey.trim() ||
      paydunyaToken.trim() ||
      cinetpayApiKey.trim() ||
      cinetpaySiteId.trim();
    if (!hasAny) {
      toast.error("Saisissez au moins une clé API à enregistrer");
      return;
    }
    setSavingKeys(true);
    try {
      const res = await savePaymentCredentialsAction({
        paydunyaMasterKey,
        paydunyaPrivateKey,
        paydunyaToken,
        cinetpayApiKey,
        cinetpaySiteId,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      if (paydunyaMasterKey && paydunyaPrivateKey && paydunyaToken) {
        setCredsStatus((prev) => ({ ...prev, paydunyaConfigured: true, paydunyaFromEnv: false }));
      }
      if (cinetpayApiKey && cinetpaySiteId) {
        setCredsStatus((prev) => ({ ...prev, cinetpayConfigured: true, cinetpayFromEnv: false }));
      }
      setPaydunyaMasterKey("");
      setPaydunyaPrivateKey("");
      setPaydunyaToken("");
      setCinetpayApiKey("");
      setCinetpaySiteId("");
      toast.success("Clés API marchand enregistrées dans Supabase", {
        description: "Vos clients peuvent maintenant payer directement sur votre compte.",
      });
      router.refresh();
    } finally {
      setSavingKeys(false);
    }
  };

  const defaultValues: OrganizationFormValues = {
    name: org.name,
    legalName: org.legalName,
    email: org.email,
    phone: org.phone,
    address: org.address,
    city: org.city,
    country: org.country,
    taxId: org.taxId,
    rccm: org.rccm,
    defaultTaxRate: org.defaultTaxRate,
    invoicePrefix: org.invoicePrefix,
    paymentTermsDays: org.paymentTermsDays,
    defaultNotes: org.defaultNotes,
    wave: org.paymentDetails.wave ?? "",
    orangeMoney: org.paymentDetails.orangeMoney ?? "",
    moovMoney: org.paymentDetails.moovMoney ?? "",
    mtnMomo: org.paymentDetails.mtnMomo ?? "",
    bankName: org.paymentDetails.bankName ?? "",
    iban: org.paymentDetails.iban ?? "",
    aggregatorEnabled: org.paymentDetails.aggregator?.enabled ?? true,
    aggregatorProvider: org.paymentDetails.aggregator?.provider ?? "paydunya",
    aggregatorMode: org.paymentDetails.aggregator?.mode ?? "sandbox",
    aggregatorChannels: org.paymentDetails.aggregator?.channels ?? ALL_ONLINE_CHANNELS,
  };

  const { register, control, handleSubmit, reset, setValue, formState } = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationFormSchema),
    defaultValues,
  });

  const watched = useWatch({ control });
  const hasChanges = formState.isDirty || logoChanged;
  const aggEnabled = watched.aggregatorEnabled ?? true;
  const aggProvider: AggregatorProvider = watched.aggregatorProvider ?? "paydunya";
  const aggMode: AggregatorMode = watched.aggregatorMode ?? "sandbox";
  const aggChannels: OnlinePaymentChannel[] = (watched.aggregatorChannels as OnlinePaymentChannel[] | undefined) ?? ALL_ONLINE_CHANNELS;

  const toggleChannel = (ch: OnlinePaymentChannel) => {
    const exists = aggChannels.includes(ch);
    const next = exists ? aggChannels.filter((c) => c !== ch) : [...aggChannels, ch];
    if (next.length === 0) {
      toast.error("Gardez au moins un moyen de paiement actif");
      return;
    }
    setValue("aggregatorChannels", next, { shouldDirty: true });
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Fichier trop lourd (2 Mo maximum)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoPreview(reader.result);
        setLogoChanged(true);
        toast.success("Logo chargé — pensez à enregistrer");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    reset(defaultValues);
    setLogoPreview(org.logoUrl);
    setLogoChanged(false);
    toast("Modifications annulées");
  };

  const onSubmit = handleSubmit(
    async (values) => {
      const res = await saveOrganizationAction(values, logoPreview);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      reset(values);
      setLogoChanged(false);
      setSavedModalOpen(true);
      router.refresh();
    },
    (errors) => {
      const keys = Object.keys(errors);
      if (keys.some((k) => ["invoicePrefix", "defaultTaxRate", "paymentTermsDays", "defaultNotes"].includes(k))) {
        setSection("billing");
      } else if (keys.some((k) => ["wave", "orangeMoney", "mtnMomo", "bankName", "iban"].includes(k))) {
        setSection("payments");
      } else {
        setSection("company");
      }
      toast.error("Vérifiez les champs en rouge");
    },
  );

  const previewName = watched.legalName || watched.name || org.name;
  const previewPrefix = (watched.invoicePrefix || org.invoicePrefix || "FAC").toUpperCase();

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
      {/* Mobile horizontal tab bar */}
      <nav
        aria-label="Navigation des paramètres"
        className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:hidden"
      >
        {SECTIONS.map(({ id, label, icon: Icon }) => {
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-line bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900",
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop sticky sidebar nav */}
      <aside className="hidden lg:sticky lg:top-6 lg:block">
        <nav aria-label="Navigation des paramètres" className="space-y-1">
          {SECTIONS.map(({ id, label, description, icon: Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
                  active
                    ? "border-line bg-neutral-100/80 text-neutral-900"
                    : "border-transparent text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
                )}
              >
                <Icon className={cn("mt-0.5 size-4 shrink-0", active ? "text-neutral-900" : "text-neutral-400")} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{label}</span>
                  <span className="block truncate text-[11px] font-normal text-neutral-500">{description}</span>
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main settings content */}
      <div className="min-w-0 space-y-6">
        {/* SECTION 1: ENTREPRISE */}
        <section className={cn("space-y-5", section !== "company" && "hidden")}>
          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-[15px] font-semibold text-neutral-900">Identité &amp; logo</h2>
              <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                Affichés en en-tête de toutes vos factures et exports PDF.
              </p>
            </div>

            <div className="space-y-5 p-5">
              {/* Live invoice header mini preview + upload */}
              <div className="flex flex-col gap-4 rounded-lg border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3.5">
                  {logoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoPreview}
                      alt={previewName}
                      className="size-14 shrink-0 rounded-full border border-line bg-white object-cover"
                    />
                  ) : (
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-base font-semibold text-white">
                      {initials(previewName)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">{previewName}</p>
                    <p className="truncate text-xs text-neutral-500">
                      {[watched.address, watched.city, watched.country].filter(Boolean).join(", ") || "Adresse non renseignée"}
                    </p>
                    {watched.taxId && <p className="truncate text-[11px] text-neutral-400">{watched.taxId}</p>}
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                  <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                    <ImagePlus />
                    Importer un logo
                  </Button>
                  {logoPreview && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setLogoPreview(null);
                        setLogoChanged(true);
                      }}
                    >
                      <Trash2 />
                      Retirer
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Nom commercial"
                  required
                  icon={<Building2 />}
                  error={formState.errors.name?.message}
                  {...register("name")}
                />
                <TextField label="Raison sociale" icon={<Building2 />} {...register("legalName")} />
                <TextField
                  label="Email professionnel"
                  type="email"
                  icon={<Mail />}
                  error={formState.errors.email?.message}
                  {...register("email")}
                />
                <TextField label="Téléphone" type="tel" icon={<Phone />} {...register("phone")} />
              </div>

              <TextField label="Adresse" icon={<MapPin />} {...register("address")} />

              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Ville" {...register("city")} />
                <TextField label="Pays" {...register("country")} />
                <TextField label="Identifiant fiscal (NINEA / IFU / NCC)" icon={<Receipt />} {...register("taxId")} />
                <TextField label="RCCM" icon={<Receipt />} {...register("rccm")} />
              </div>
            </div>
          </Card>
        </section>

        {/* SECTION 2: FACTURATION */}
        <section className={cn("space-y-5", section !== "billing" && "hidden")}>
          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-[15px] font-semibold text-neutral-900">Règles de facturation</h2>
              <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                Valeurs pré-remplies automatiquement à la création d&apos;une nouvelle facture.
              </p>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-4 py-3 text-xs">
                <span className="text-neutral-500">Aperçu du prochain numéro</span>
                <span className="rounded border border-line bg-white px-2.5 py-1 font-mono font-semibold text-neutral-900">
                  {previewPrefix}-2026-0024
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Préfixe"
                  required
                  icon={<Hash />}
                  error={formState.errors.invoicePrefix?.message}
                  {...register("invoicePrefix")}
                />
                <TextField
                  label="TVA par défaut (%)"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min={0}
                  max={100}
                  icon={<Percent />}
                  error={formState.errors.defaultTaxRate?.message}
                  {...register("defaultTaxRate", { valueAsNumber: true })}
                />
                <TextField
                  label="Délai (jours)"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={365}
                  icon={<CalendarClock />}
                  error={formState.errors.paymentTermsDays?.message}
                  {...register("paymentTermsDays", { valueAsNumber: true })}
                />
              </div>

              <TextAreaField
                label="Mentions et conditions par défaut"
                placeholder="Conditions de règlement, pénalités de retard…"
                error={formState.errors.defaultNotes?.message}
                {...register("defaultNotes")}
              />
            </div>
          </Card>
        </section>

        {/* SECTION 3: PAIEMENTS */}
        <section className={cn("space-y-5", section !== "payments" && "hidden")}>
          {/* Agrégateur de paiement en ligne (PayDunya / CinetPay) */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[15px] font-semibold text-neutral-900">Agrégateur de paiement en ligne</h2>
                  <AggregatorBadge provider={aggProvider} />
                </div>
                <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                  Une seule API pour encaisser Orange Money, Wave, Moov Money (Mobicash) et Visa/Mastercard sur vos liens de facture.
                </p>
              </div>
              <Toggle
                checked={aggEnabled}
                onChange={(v) => setValue("aggregatorEnabled", v, { shouldDirty: true })}
                label="Activer le paiement en ligne"
              />
            </div>

            <div className={cn("space-y-5 p-5", !aggEnabled && "opacity-50")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-medium text-neutral-600">Agrégateur actif</p>
                  <SegmentedControl
                    value={aggProvider}
                    onChange={(v) => setValue("aggregatorProvider", v, { shouldDirty: true })}
                    options={[
                      { value: "paydunya", label: "PayDunya" },
                      { value: "cinetpay", label: "CinetPay" },
                    ]}
                  />
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-neutral-600">Environnement</p>
                  <SegmentedControl
                    value={aggMode}
                    onChange={(v) => setValue("aggregatorMode", v, { shouldDirty: true })}
                    options={[
                      { value: "sandbox", label: "Sandbox (Test)" },
                      { value: "live", label: "Production (Live)" },
                    ]}
                  />
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-medium text-neutral-600">
                  Moyens de paiement proposés sur vos liens de facture
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {ALL_ONLINE_CHANNELS.map((ch) => {
                    const meta = ONLINE_CHANNEL_META[ch];
                    const active = aggChannels.includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => toggleChannel(ch)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                          active
                            ? "border-neutral-900 bg-neutral-50"
                            : "border-line bg-white hover:border-neutral-300",
                        )}
                      >
                        <PaymentMethodIcon method={ch} size="md" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-neutral-900">{meta.label}</p>
                          <p className="truncate text-xs text-neutral-500">{meta.description}</p>
                        </div>
                        <span
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center rounded border text-[10px]",
                            active
                              ? "border-neutral-900 bg-neutral-900 text-white"
                              : "border-neutral-300 bg-white text-transparent",
                          )}
                        >
                          ✓
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4 rounded-lg border border-line bg-canvas p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-neutral-900">
                      Clés API marchand ({aggProvider === "paydunya" ? "PayDunya" : "CinetPay"})
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      L&apos;argent encaissé sur vos factures arrive directement sur votre compte{" "}
                      {aggProvider === "paydunya" ? "PayDunya" : "CinetPay"}.
                    </p>
                  </div>
                  {(aggProvider === "paydunya" ? credsStatus.paydunyaConfigured : credsStatus.cinetpayConfigured) ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-100/80 px-2.5 py-1 text-xs font-medium text-emerald-800">
                      <span className="size-1.5 rounded-full bg-emerald-600" />
                      Clés actives
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-neutral-200/80 px-2.5 py-1 text-xs font-medium text-neutral-700">
                      <span className="size-1.5 rounded-full bg-neutral-500" />
                      Mode test (clés non définies)
                    </span>
                  )}
                </div>

                {aggProvider === "paydunya" ? (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <TextField
                      label="Master Key"
                      type="password"
                      name="paydunyaMasterKey"
                      icon={<KeyRound />}
                      placeholder={credsStatus.paydunyaConfigured ? "•••••••• (configurée)" : "Votre Master Key"}
                      value={paydunyaMasterKey}
                      onChange={(e) => setPaydunyaMasterKey(e.target.value)}
                    />
                    <TextField
                      label="Private Key"
                      type="password"
                      name="paydunyaPrivateKey"
                      icon={<KeyRound />}
                      placeholder={credsStatus.paydunyaConfigured ? "•••••••• (configurée)" : "Votre Private Key"}
                      value={paydunyaPrivateKey}
                      onChange={(e) => setPaydunyaPrivateKey(e.target.value)}
                    />
                    <TextField
                      label="Token API"
                      type="password"
                      name="paydunyaToken"
                      icon={<KeyRound />}
                      placeholder={credsStatus.paydunyaConfigured ? "•••••••• (configuré)" : "Votre Token"}
                      value={paydunyaToken}
                      onChange={(e) => setPaydunyaToken(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <TextField
                      label="API Key CinetPay"
                      type="password"
                      name="cinetpayApiKey"
                      icon={<KeyRound />}
                      placeholder={credsStatus.cinetpayConfigured ? "•••••••• (configurée)" : "Votre API Key"}
                      value={cinetpayApiKey}
                      onChange={(e) => setCinetpayApiKey(e.target.value)}
                    />
                    <TextField
                      label="Site ID CinetPay"
                      type="text"
                      name="cinetpaySiteId"
                      icon={<Hash />}
                      placeholder={credsStatus.cinetpayConfigured ? "Configuré" : "Ex. 5871234"}
                      value={cinetpaySiteId}
                      onChange={(e) => setCinetpaySiteId(e.target.value)}
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <p className="text-[11px] text-neutral-500">
                    Webhook :{" "}
                    <code className="rounded bg-white px-1.5 py-0.5 text-[11px] text-neutral-800">
                      /api/payments/webhook/{aggProvider}
                    </code>
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={savingKeys}
                    onClick={handleSaveCredentials}
                  >
                    <KeyRound />
                    {savingKeys ? "Enregistrement…" : "Enregistrer les clés API"}
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-[15px] font-semibold text-neutral-900">Coordonnées d&apos;encaissement (pied de facture)</h2>
              <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                Affichées en pied de page de vos factures PDF et aperçus.
              </p>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Orange Money"
                  icon={<PaymentMethodIcon method="orange_money" size="sm" />}
                  placeholder="+223 70 00 00 00"
                  {...register("orangeMoney")}
                />
                <TextField
                  label="Wave"
                  icon={<PaymentMethodIcon method="wave" size="sm" />}
                  placeholder="+223 70 00 00 00"
                  {...register("wave")}
                />
                <TextField
                  label="Moov Money (Mobicash)"
                  icon={<PaymentMethodIcon method="moov_money" size="sm" />}
                  placeholder="+223 60 00 00 00"
                  {...register("moovMoney")}
                />
                <TextField
                  label="MTN Mobile Money"
                  icon={<PaymentMethodIcon method="mtn_momo" size="sm" />}
                  placeholder="+225 05 00 00 00 00"
                  {...register("mtnMomo")}
                />
                <TextField label="Banque" icon={<CreditCard />} placeholder="Ex. Ecobank Mali / BDM-SA" {...register("bankName")} />
                <TextField label="IBAN / RIB" icon={<Smartphone />} {...register("iban")} />
              </div>

              {/* Live payment footer preview */}
              <div className="rounded-lg border border-line bg-canvas p-4 text-xs">
                <p className="font-semibold text-neutral-900">Aperçu pied de facture</p>
                <div className="mt-2 space-y-0.5 text-neutral-600">
                  {watched.orangeMoney && <p>Orange Money : {watched.orangeMoney}</p>}
                  {watched.wave && <p>Wave : {watched.wave}</p>}
                  {watched.moovMoney && <p>Moov Money (Mobicash) : {watched.moovMoney}</p>}
                  {watched.mtnMomo && <p>MTN MoMo : {watched.mtnMomo}</p>}
                  {watched.iban && (
                    <p className="break-all">
                      Virement{watched.bankName ? ` (${watched.bankName})` : ""} : {watched.iban}
                    </p>
                  )}
                  {!watched.wave && !watched.orangeMoney && !watched.moovMoney && !watched.mtnMomo && !watched.iban && (
                    <p className="italic text-neutral-400">Aucune coordonnée renseignée.</p>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* SECTION 4: COMPTE */}
        <section className={cn("space-y-5", section !== "account" && "hidden")}>
          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-[15px] font-semibold text-neutral-900">Profil utilisateur</h2>
              <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                Compte propriétaire de l&apos;espace {org.name}.
              </p>
            </div>
            <div className="space-y-5 p-5">
              <div className="flex items-center gap-3.5 rounded-lg border border-line bg-canvas p-4">
                <Avatar name={user.fullName} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-900">{user.fullName}</p>
                  <p className="truncate text-xs text-neutral-500">{user.email}</p>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-neutral-200/75 px-2 py-0.5 text-[11px] font-medium text-neutral-800">
                    Propriétaire
                  </span>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Nom complet" value={user.fullName} readOnly disabled name="userName" />
                <TextField label="Email" value={user.email} readOnly disabled name="userEmail" />
              </div>
            </div>
          </Card>
        </section>

        {/* Save bar */}
        <div className="sticky bottom-20 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3 lg:bottom-4">
          <p className="text-xs text-neutral-500">
            {hasChanges ? (
              <span className="font-medium text-neutral-900">Modifications non enregistrées</span>
            ) : (
              "Tous vos paramètres sont à jour."
            )}
          </p>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <Button variant="secondary" size="sm" onClick={handleReset} disabled={formState.isSubmitting}>
                <RotateCcw />
                Annuler
              </Button>
            )}
            <Button type="submit" size="sm" disabled={formState.isSubmitting}>
              <Save />
              Enregistrer
            </Button>
          </div>
        </div>
      </div>
      {/* Custom confirmation modal after saving settings */}
      <Dialog
        open={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
        title="Paramètres enregistrés"
        className="max-w-md"
      >
        <div className="flex items-start gap-3 rounded-lg border border-line bg-canvas p-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-800">
            <CheckCircle2 className="size-4" />
          </span>
          <div className="min-w-0 text-sm text-neutral-600">
            <p className="font-medium text-neutral-900">Vos modifications sont actives.</p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              Les informations de votre entreprise, la TVA et vos coordonnées de paiement s&apos;appliquent
              immédiatement sur toutes vos factures et nouveaux documents.
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setSavedModalOpen(false)} className="w-full sm:w-auto">
            Continuer ici
          </Button>
          <ButtonLink href="/invoices/new" className="w-full sm:w-auto">
            Créer une facture
          </ButtonLink>
        </div>
      </Dialog>
    </form>
  );
}
