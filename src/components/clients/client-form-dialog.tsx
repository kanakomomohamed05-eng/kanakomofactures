"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Building2, Mail, MapPin, Pencil, Phone, Plus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { saveClientAction } from "@/app/(app)/actions";
import { clientFormSchema, type ClientFormValues } from "@/lib/validation/schemas";
import type { Client } from "@/lib/types";

const empty: ClientFormValues = {
  name: "",
  contactName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  country: "Sénégal",
  taxId: "",
};

function toValues(client?: Client): ClientFormValues {
  if (!client) return empty;
  return {
    name: client.name,
    contactName: client.contactName ?? "",
    email: client.email,
    phone: client.phone,
    address: client.address,
    city: client.city,
    country: client.country,
    taxId: client.taxId ?? "",
  };
}

export function ClientFormDialog({
  client,
  autoOpenParam,
  compact = false,
}: {
  client?: Client;
  autoOpenParam?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const isEdit = !!client;

  const { register, handleSubmit, reset, formState } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: toValues(client),
  });

  useEffect(() => {
    if (autoOpenParam && searchParams.get(autoOpenParam) === "1") setOpen(true);
  }, [autoOpenParam, searchParams]);

  const openModal = () => {
    reset(toValues(client));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    if (autoOpenParam && searchParams.get(autoOpenParam)) router.replace(window.location.pathname);
  };

  const onSubmit = handleSubmit(async (values) => {
    setPending(true);
    try {
      const res = await saveClientAction(values, client?.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(isEdit ? "Client mis à jour" : `Client « ${res.data.name} » ajouté`);
      if (!isEdit) reset(empty);
      close();
      router.refresh();
    } finally {
      setPending(false);
    }
  });

  return (
    <>
      {isEdit ? (
        compact ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={openModal}
            aria-label={`Modifier ${client.name}`}
            className="h-7 px-2 text-xs"
          >
            <Pencil />
            <span className="hidden sm:inline">Modifier</span>
          </Button>
        ) : (
          <Button variant="secondary" onClick={openModal}>
            <Pencil />
            Modifier
          </Button>
        )
      ) : (
        <Button onClick={openModal}>
          <Plus />
          Nouveau client
        </Button>
      )}

      <Dialog
        open={open}
        onClose={close}
        title={isEdit ? "Modifier le client" : "Nouveau client"}
        description="Ces informations apparaîtront sur vos factures."
        className="max-w-xl"
      >
        <form noValidate onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Nom / Raison sociale"
              required
              icon={<Building2 />}
              error={formState.errors.name?.message}
              {...register("name")}
            />
            <TextField label="Contact" icon={<UserRound />} placeholder="Nom du contact" {...register("contactName")} />
            <TextField
              label="Email"
              type="email"
              icon={<Mail />}
              placeholder="client@exemple.com"
              error={formState.errors.email?.message}
              {...register("email")}
            />
            <TextField
              label="Téléphone"
              type="tel"
              icon={<Phone />}
              placeholder="+221 77 000 00 00"
              error={formState.errors.phone?.message}
              {...register("phone")}
            />
          </div>
          <TextField label="Adresse" icon={<MapPin />} placeholder="Rue, quartier" {...register("address")} />
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Ville" {...register("city")} />
            <TextField label="Pays" {...register("country")} />
            <TextField label="N° fiscal" placeholder="NINEA, IFU, NCC…" {...register("taxId")} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={close} disabled={pending}>
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {isEdit ? "Enregistrer" : "Ajouter le client"}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
