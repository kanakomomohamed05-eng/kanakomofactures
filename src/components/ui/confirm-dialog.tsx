"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => unknown;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
}

/**
 * Reusable confirmation modal used everywhere a destructive or sensitive action
 * requires explicit user confirmation (delete client, delete invoice, etc.).
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Oui, supprimer",
  cancelLabel = "Non, annuler",
  variant = "danger",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title} className="max-w-md">
      <div className="flex items-start gap-3 rounded-lg border border-line bg-neutral-50/70 p-3.5">
        <span
          className={
            variant === "danger"
              ? "flex size-8 shrink-0 items-center justify-center rounded-md bg-red-100/80 text-red-700"
              : "flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-white text-neutral-700"
          }
        >
          <AlertTriangle className="size-4" />
        </span>
        <p className="text-sm leading-relaxed text-neutral-600">{description}</p>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={loading} className="w-full sm:w-auto">
          {cancelLabel}
        </Button>
        <Button
          variant={variant === "danger" ? "danger" : "primary"}
          onClick={onConfirm}
          disabled={loading}
          className="w-full sm:w-auto"
        >
          {variant === "danger" && <Trash2 />}
          {loading ? "Traitement…" : confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
