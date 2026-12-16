"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Building2, Globe, Hash, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { Dropdown } from "@/components/ui/dropdown";
import { createClient } from "@/lib/supabase/client";
import type { Currency } from "@/lib/types";

export default function OnboardingPage() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("Dakar");
  const [country, setCountry] = useState("Sénégal");
  const [currency, setCurrency] = useState<Currency>("XOF");
  const [prefix, setPrefix] = useState("FAC");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Indiquez le nom de votre entreprise");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error } = await supabase.rpc("create_organization_for_user", {
        p_name: name.trim(),
        p_email: user?.email ?? "",
        p_city: city.trim(),
        p_country: country.trim() || "Sénégal",
        p_currency: currency,
        p_invoice_prefix: prefix.trim().toUpperCase() || "FAC",
      });

      if (error) {
        toast.error("Impossible de créer votre entreprise", { description: error.message });
        return;
      }

      toast.success("Entreprise configurée");
      window.location.assign("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full p-6 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Configurez votre entreprise</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Ces informations apparaîtront sur vos factures. Vous pourrez tout modifier dans les paramètres.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <TextField
          label="Nom de l'entreprise"
          required
          name="name"
          placeholder="Ex. Kanakomo Studio"
          icon={<Building2 />}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Ville"
            name="city"
            placeholder="Dakar"
            icon={<MapPin />}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <TextField
            label="Pays"
            name="country"
            placeholder="Sénégal"
            icon={<Globe />}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Dropdown
            label="Devise"
            value={currency}
            onChange={(v) => setCurrency(v as Currency)}
            options={[
              { value: "XOF", label: "FCFA (UEMOA · XOF)" },
              { value: "XAF", label: "FCFA (CEMAC · XAF)" },
            ]}
          />
          <TextField
            label="Préfixe de facture"
            name="prefix"
            placeholder="FAC"
            icon={<Hash />}
            value={prefix}
            onChange={(e) => setPrefix(e.target.value.toUpperCase())}
          />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Initialisation…" : "Accéder au tableau de bord"}
          <ArrowRight />
        </Button>
      </form>
    </Card>
  );
}
