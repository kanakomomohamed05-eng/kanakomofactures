"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Building2, CheckCircle2, Lock, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatAuthError } from "@/lib/supabase/auth-errors";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !company.trim() || !email.trim() || password.length < 6) {
      toast.error("Complétez tous les champs (mot de passe de 6 caractères min.)");
      return;
    }

    if (!isSupabaseConfigured()) {
      toast.error("Configuration Supabase manquante (.env.local)");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          data: {
            full_name: fullName.trim(),
            company_name: company.trim(),
          },
        },
      });

      if (error) {
        toast.error("Impossible de créer le compte", { description: formatAuthError(error.message) });
        return;
      }

      if (data.session) {
        const { error: orgError } = await supabase.rpc("create_organization_for_user", {
          p_name: company.trim(),
          p_email: email.trim(),
        });
        if (orgError) {
          toast.error("Compte créé, mais erreur lors de l'initialisation de l'entreprise", {
            description: orgError.message,
          });
          window.location.assign("/onboarding");
          return;
        }
        toast.success("Compte créé avec succès", { description: `Bienvenue ${fullName.trim()} !` });
        window.location.assign("/dashboard");
      } else {
        setNeedsEmailConfirm(true);
        toast.success("Vérifiez votre boîte email pour confirmer votre compte.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (needsEmailConfirm) {
    return (
      <Card className="w-full p-6 sm:p-8">
        <div className="flex size-10 items-center justify-center rounded-lg border border-line bg-neutral-50 text-emerald-700">
          <CheckCircle2 className="size-5" />
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-neutral-900">Confirmez votre email</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Un lien de confirmation a été envoyé à <span className="font-medium text-neutral-900">{email}</span>. Cliquez
          dessus pour activer votre espace <span className="font-medium text-neutral-900">{company}</span>.
        </p>
        <p className="mt-6 text-center text-xs text-neutral-500">
          Déjà confirmé ?{" "}
          <Link href="/login" className="font-medium text-neutral-900 hover:underline">
            Se connecter
          </Link>
        </p>
      </Card>
    );
  }

  return (
    <Card className="w-full p-6 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Créer un compte</h1>
      <p className="mt-1 text-sm text-neutral-500">Commencez à facturer en FCFA en moins de 2 minutes.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <TextField
          label="Nom complet"
          required
          name="fullName"
          placeholder="Ex. Aminata Diallo"
          icon={<UserRound />}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <TextField
          label="Nom de votre entreprise"
          required
          name="company"
          placeholder="Ex. Kanakomo Studio"
          icon={<Building2 />}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
        <TextField
          label="Email professionnel"
          type="email"
          required
          name="email"
          placeholder="vous@entreprise.sn"
          icon={<Mail />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Mot de passe"
          type="password"
          required
          name="password"
          placeholder="6 caractères minimum"
          icon={<Lock />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Création…" : "Créer mon espace"}
          <ArrowRight />
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-neutral-500">
        Déjà inscrit ?{" "}
        <Link href="/login" className="font-medium text-neutral-900 hover:underline">
          Se connecter
        </Link>
      </p>
    </Card>
  );
}
