"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteClientAction } from "@/app/(app)/actions";

export function ClientDeleteButton({
  clientId,
  clientName,
  redirectTo,
  compact = false,
}: {
  clientId: string;
  clientName: string;
  redirectTo?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const handleConfirm = async () => {
    setPending(true);
    try {
      const res = await deleteClientAction(clientId);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Client « ${clientName} » supprimé`);
      setOpen(false);
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        size={compact ? "sm" : "md"}
        onClick={() => setOpen(true)}
        aria-label={`Supprimer ${clientName}`}
        className={
          compact
            ? "h-7 px-2 text-xs text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            : "text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        }
      >
        <Trash2 />
        {!compact && <span>Supprimer</span>}
      </Button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
        title="Supprimer ce client ?"
        description={`Voulez-vous vraiment supprimer le client « ${clientName} » ? Cette action est définitive.`}
        loading={pending}
      />
    </>
  );
}
