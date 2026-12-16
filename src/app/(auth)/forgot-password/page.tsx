"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatAuthError } from "@/lib/supabase/auth-errors";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Renseignez votre adresse email");
      return;
    }
    if (!isSupabaseConfigured()) {
      toast.error("Configuration Supabase manquante (.env.local)");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
      });
      if (error) {
        toast.error("Erreur lors de l'envoi", { description: formatAuthError(error.message) });
        return;
      }
      setSent(true);
      toast.success("Lien de réinitialisation envoyé");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full p-6 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Mot de passe oublié</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Saisissez votre email pour recevoir un lien de réinitialisation.
      </p>

      {sent ? (
        <div className="mt-6 rounded-lg border border-line bg-neutral-50 p-4 text-sm text-neutral-700">
          Si un compte existe pour <span className="font-medium text-neutral-900">{email}</span>, vous recevrez un email
          dans quelques instants.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Envoi…" : "Envoyer le lien"}
          </Button>
        </form>
      )}

      <div className="mt-6 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft className="size-3.5" />
          Retour à la connexion
        </Link>
      </div>
    </Card>
  );
}
