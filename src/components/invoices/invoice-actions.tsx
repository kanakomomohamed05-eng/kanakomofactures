"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeftRight, Check, ChevronDown, Copy, CreditCard, Download, Link2, Pencil, Trash2 } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { Dropdown } from "@/components/ui/dropdown";
import { TextField } from "@/components/ui/field";
import { PaymentMethodIcon } from "@/components/payments/payment-icons";
import { StatusBadge } from "@/components/ui/badge";
import {
  changeInvoiceStatusAction,
  deleteInvoiceAction,
  duplicateInvoiceAction,
  recordPaymentAction,
} from "@/app/(app)/actions";
import { downloadInvoice } from "@/lib/invoice/download";
import { formatFCFA, todayISO } from "@/lib/format";
import { PAYMENT_METHOD_LABELS } from "@/lib/labels";
import type { DisplayStatus, InvoiceStatus, PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_CHOICES: { value: InvoiceStatus; label: string; description: string }[] = [
  { value: "draft", label: "Brouillon", description: "En cours de rédaction" },
  { value: "sent", label: "Envoyée", description: "En attente de règlement" },
  { value: "paid", label: "Payée", description: "Intégralement réglée" },
  { value: "cancelled", label: "Annulée", description: "Exclue du CA" },
];

export function InvoiceActions({
  invoiceId,
  invoiceNumber,
  rawStatus,
  status,
  outstanding,
}: {
  invoiceId: string;
  invoiceNumber: string;
  rawStatus: InvoiceStatus;
  status: DisplayStatus;
  outstanding: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // Instant status menu
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const statusMenuRef = useRef<HTMLDivElement>(null);

  // Payment dialog
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [amount, setAmount] = useState(String(outstanding));
  const [paidOn, setPaidOn] = useState(todayISO());
  const [method, setMethod] = useState<PaymentMethod>("wave");
  const [reference, setReference] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Delete confirm dialog
  const [deleteOpen, setDeleteOpen] = useState(false);

  const isOpen = status === "sent" || status === "overdue";

  useEffect(() => {
    if (!statusMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setStatusMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStatusMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [statusMenuOpen]);

  const handleStatusChange = async (next: InvoiceStatus) => {
    if (next === rawStatus) {
      setStatusMenuOpen(false);
      return;
    }
    setStatusMenuOpen(false);
    setBusy(true);
    try {
      const res = await changeInvoiceStatusAction(invoiceId, next);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Statut mis à jour");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async () => {
    setBusy(true);
    try {
      const res = await duplicateInvoiceAction(invoiceId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Facture dupliquée en brouillon");
      router.push(`/invoices/${res.data.id}/edit`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteInvoiceAction(invoiceId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Facture supprimée");
      setDeleteOpen(false);
      router.push("/invoices");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isInteger(value) || value <= 0) return setPaymentError("Montant entier supérieur à 0");
    if (value > outstanding) return setPaymentError(`Maximum ${formatFCFA(outstanding)}`);
    setPaymentError(null);
    setBusy(true);
    try {
      const res = await recordPaymentAction(invoiceId, {
        amount: value,
        paidOn,
        method,
        reference: reference.trim() || undefined,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Paiement de ${formatFCFA(value)} enregistré`);
      setPaymentOpen(false);
      setReference("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {/* Instant status dropdown */}
        <div ref={statusMenuRef} className="relative">
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            aria-haspopup="menu"
            aria-expanded={statusMenuOpen}
            onClick={() => setStatusMenuOpen((o) => !o)}
            className={cn(statusMenuOpen && "border-neutral-900")}
          >
            <ArrowLeftRight />
            <span>Changer le statut</span>
            <ChevronDown className={cn("transition-transform duration-200", statusMenuOpen && "rotate-180")} />
          </Button>

          {statusMenuOpen && (
            <div
              role="menu"
              className="absolute left-0 top-[calc(100%+6px)] z-50 w-[min(calc(100vw-2rem),16rem)] rounded-lg border border-neutral-900/15 bg-white p-1.5 sm:left-auto sm:right-0"
            >
              <p className="px-2.5 py-1 text-[11px] font-medium text-neutral-400">Statut de la facture</p>
              <div className="mt-0.5 space-y-0.5">
                {STATUS_CHOICES.map((choice) => {
                  const isCurrent = choice.value === rawStatus;
                  return (
                    <button
                      key={choice.value}
                      type="button"
                      role="menuitem"
                      onClick={() => handleStatusChange(choice.value)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left transition-colors",
                        isCurrent ? "bg-neutral-100" : "hover:bg-neutral-50",
                      )}
                    >
                      <div className="min-w-0">
                        <StatusBadge status={choice.value} />
                        <p className="mt-1 text-[11px] text-neutral-500">{choice.description}</p>
                      </div>
                      {isCurrent && <Check className="size-4 shrink-0 text-neutral-900" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <Link href={`/invoices/${invoiceId}/edit`} className={buttonClasses("secondary", "sm")}>
          <Pencil />
          Modifier
        </Link>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadInvoice({ invoiceId, invoiceNumber })}
        >
          <Download />
          Télécharger PDF
        </Button>

        <Button variant="secondary" size="sm" onClick={handleDuplicate} disabled={busy}>
          <Copy />
          Dupliquer
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setDeleteOpen(true)}
          disabled={busy}
          className="text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 />
          Supprimer
        </Button>

        {isOpen && (
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              const url = `${window.location.origin}/pay/${invoiceId}`;
              try {
                await navigator.clipboard.writeText(url);
                toast.success("Lien de paiement copié", {
                  description: url,
                  action: {
                    label: "Ouvrir",
                    onClick: () => window.open(url, "_blank", "noopener,noreferrer"),
                  },
                });
              } catch {
                window.open(url, "_blank", "noopener,noreferrer");
              }
            }}
          >
            <Link2 />
            Lien de paiement
          </Button>
        )}

        {isOpen && (
          <Button
            size="sm"
            onClick={() => {
              setAmount(String(outstanding));
              setPaymentOpen(true);
            }}
            disabled={busy}
          >
            <CreditCard />
            Encaisser
          </Button>
        )}
      </div>

      {/* Reusable delete confirmation modal */}
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Supprimer cette facture ?"
        description={`Voulez-vous vraiment supprimer la facture ${invoiceNumber} ? Cette action est définitive.`}
        confirmLabel="Oui, supprimer"
        cancelLabel="Non, annuler"
        loading={busy}
      />

      {/* Payment dialog */}
      <Dialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Enregistrer un paiement"
        description={`Reste à encaisser : ${formatFCFA(outstanding)}`}
      >
        <form className="space-y-4" onSubmit={handlePaymentSubmit}>
          <TextField
            label="Montant (FCFA)"
            name="amount"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={paymentError ?? undefined}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <DatePicker label="Date du paiement" required value={paidOn} onChange={setPaidOn} />
            <Dropdown
              label="Moyen de paiement"
              value={method}
              onChange={(v) => setMethod(v as PaymentMethod)}
              options={Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => ({
                value,
                label,
                leading: <PaymentMethodIcon method={value as PaymentMethod} size="sm" />,
              }))}
            />
          </div>
          <TextField
            label="Référence (optionnel)"
            name="reference"
            placeholder="Ex. ID de transaction Wave"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setPaymentOpen(false)} disabled={busy}>
              Annuler
            </Button>
            <Button type="submit" disabled={busy}>
              Enregistrer
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
