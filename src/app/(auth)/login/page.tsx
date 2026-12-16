"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatAuthError } from "@/lib/supabase/auth-errors";

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Renseignez votre email et votre mot de passe");
      return;
    }

    if (!isSupabaseConfigured()) {
      toast.error("Configuration Supabase manquante (.env.local)");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error("Connexion impossible", {
          description: formatAuthError(error.message),
        });
        return;
      }

      toast.success("Connexion réussie");
      const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
      // Hard navigation clears Next.js client router cache so fresh DB data loads immediately
      window.location.assign(safeNext);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full p-6 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Connexion</h1>
      <p className="mt-1 text-sm text-neutral-500">Accédez à votre espace de facturation Kanakomo.</p>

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
        <TextField
          label="Mot de passe"
          type="password"
          required
          name="password"
          placeholder="••••••••"
          icon={<Lock />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-xs font-medium text-neutral-600 hover:text-neutral-900">
            Mot de passe oublié ?
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
          <ArrowRight />
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-neutral-500">
        Pas encore de compte ?{" "}
        <Link href="/signup" className="font-medium text-neutral-900 hover:underline">
          Créer un compte
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
