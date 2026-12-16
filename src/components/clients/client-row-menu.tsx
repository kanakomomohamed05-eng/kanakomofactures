"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Building2, Eye, FilePlus2, Mail, MapPin, Pencil, Phone, Trash2, UserRound } from "lucide-react";
import { ActionMenu } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { deleteClientAction, saveClientAction } from "@/app/(app)/actions";
import { clientFormSchema, type ClientFormValues } from "@/lib/validation/schemas";
import type { Client } from "@/lib/types";

export function ClientRowMenu({ client }: { client: Client }) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const { register, handleSubmit, reset, formState } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      name: client.name,
      contactName: client.contactName ?? "",
      email: client.email,
      phone: client.phone,
      address: client.address,
      city: client.city,
      country: client.country,
      taxId: client.taxId ?? "",
    },
  });

  const openEdit = () => {
    reset({
      name: client.name,
      contactName: client.contactName ?? "",
      email: client.email,
      phone: client.phone,
      address: client.address,
      city: client.city,
      country: client.country,
      taxId: client.taxId ?? "",
    });
    setEditOpen(true);
  };

  const onSave = handleSubmit(async (values) => {
    setBusy(true);
    try {
      const res = await saveClientAction(values, client.id);
      if (!res.ok) return toast.error(res.error);
      toast.success("Client mis à jour");
      setEditOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  });

  const onDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteClientAction(client.id);
      if (!res.ok) return toast.error(res.error);
      toast.success(`Client « ${client.name} » supprimé`);
      setDeleteOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ActionMenu
        label={`Options pour ${client.name}`}
        items={[
          { label: "Voir la fiche", icon: <Eye />, href: `/clients/${client.id}` },
          { label: "Nouvelle facture", icon: <FilePlus2 />, href: `/invoices/new?client=${client.id}` },
          { label: "Modifier", icon: <Pencil />, onClick: openEdit },
          { label: "Supprimer", icon: <Trash2 />, onClick: () => setDeleteOpen(true), danger: true },
        ]}
      />

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Modifier le client"
        description="Ces informations apparaîtront sur vos factures."
        className="max-w-xl"
      >
        <form noValidate onSubmit={onSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Nom / Raison sociale"
              required
              icon={<Building2 />}
              error={formState.errors.name?.message}
              {...register("name")}
            />
            <TextField label="Contact" icon={<UserRound />} {...register("contactName")} />
            <TextField
              label="Email"
              type="email"
              icon={<Mail />}
              error={formState.errors.email?.message}
              {...register("email")}
            />
            <TextField
              label="Téléphone"
              type="tel"
              icon={<Phone />}
              error={formState.errors.phone?.message}
              {...register("phone")}
            />
          </div>
          <TextField label="Adresse" icon={<MapPin />} {...register("address")} />
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Ville" {...register("city")} />
            <TextField label="Pays" {...register("country")} />
            <TextField label="N° fiscal" {...register("taxId")} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)} disabled={busy}>
              Annuler
            </Button>
            <Button type="submit" disabled={busy}>
              Enregistrer
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={onDelete}
        title="Supprimer ce client ?"
        description={`Voulez-vous vraiment supprimer le client « ${client.name} » ? Cette action est définitive.`}
        loading={busy}
      />
    </>
  );
}
