"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Copy, Eye, Pencil, Send, Trash2 } from "lucide-react";
import { ActionMenu, type ActionMenuItem } from "@/components/ui/action-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  changeInvoiceStatusAction,
  deleteInvoiceAction,
  duplicateInvoiceAction,
} from "@/app/(app)/actions";
import type { DisplayStatus, InvoiceStatus } from "@/lib/types";

export function InvoiceRowMenu({
  invoiceId,
  invoiceNumber,
  rawStatus,
  displayStatus,
}: {
  invoiceId: string;
  invoiceNumber: string;
  rawStatus: InvoiceStatus;
  displayStatus: DisplayStatus;
}) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const runStatus = async (next: InvoiceStatus, msg: string) => {
    setBusy(true);
    try {
      const res = await changeInvoiceStatusAction(invoiceId, next);
      if (!res.ok) return toast.error(res.error);
      toast.success(msg);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const runDuplicate = async () => {
    setBusy(true);
    try {
      const res = await duplicateInvoiceAction(invoiceId);
      if (!res.ok) return toast.error(res.error);
      toast.success("Facture dupliquée en brouillon");
      router.push(`/invoices/${res.data.id}/edit`);
    } finally {
      setBusy(false);
    }
  };

  const runDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteInvoiceAction(invoiceId);
      if (!res.ok) return toast.error(res.error);
      toast.success("Facture supprimée");
      setDeleteOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const items: ActionMenuItem[] = [
    { label: "Voir le détail", icon: <Eye />, href: `/invoices/${invoiceId}` },
    { label: "Modifier", icon: <Pencil />, href: `/invoices/${invoiceId}/edit` },
    ...(rawStatus === "draft"
      ? [{ label: "Envoyer la facture", icon: <Send />, onClick: () => runStatus("sent", "Facture envoyée"), disabled: busy }]
      : []),
    ...(displayStatus === "sent" || displayStatus === "overdue"
      ? [{ label: "Marquer payée", icon: <CheckCircle2 />, onClick: () => runStatus("paid", "Facture marquée payée"), disabled: busy }]
      : []),
    { label: "Dupliquer", icon: <Copy />, onClick: runDuplicate, disabled: busy },
    { label: "Supprimer", icon: <Trash2 />, onClick: () => setDeleteOpen(true), danger: true, disabled: busy },
  ];

  return (
    <>
      <ActionMenu items={items} label={`Options pour ${invoiceNumber}`} />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={runDelete}
        title="Supprimer cette facture ?"
        description={`Voulez-vous vraiment supprimer la facture ${invoiceNumber} ? Cette action est définitive.`}
        loading={busy}
      />
    </>
  );
}
