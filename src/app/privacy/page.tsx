import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de confidentialité de Kanakomo Factures (africa-facture.com) : données collectées, sécurité, paiements et droits des utilisateurs.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-canvas px-4 py-8 text-neutral-900 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between gap-4">
          <Link href="/">
            <Logo />
          </Link>
          <Link href="/" className="text-xs font-medium text-neutral-500 hover:text-neutral-900">
            ← Retour à l&apos;accueil
          </Link>
        </header>

        <Card className="p-6 sm:p-10">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Politique de confidentialité</h1>
          <p className="mt-1 text-xs text-neutral-500">Dernière mise à jour : décembre 2026 · Kanakomo Factures (africa-facture.com)</p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-neutral-700">
            <section>
              <h2 className="text-base font-semibold text-neutral-900">1. Responsable du traitement</h2>
              <p className="mt-1.5">
                L&apos;application web et mobile <strong>Kanakomo Factures</strong> (<code>africa-facture.com</code> et
                l&apos;application Android <code>com.facture_kanakomo_boutique.twa</code>) est éditée par{" "}
                <strong>Mohamed Kanakomo</strong>. Pour toute question relative à vos données personnelles, vous pouvez
                nous écrire à{" "}
                <a href="mailto:kanakomomohamed05@gmail.com" className="font-medium text-neutral-900 underline">
                  kanakomomohamed05@gmail.com
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">2. Données collectées</h2>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                <li>
                  <strong>Informations de compte</strong> : nom complet, adresse email, mot de passe chiffré.
                </li>
                <li>
                  <strong>Informations d&apos;entreprise</strong> : nom commercial, raison sociale, logo, téléphone,
                  adresse, NINEA / RCCM / IFU / NCC et coordonnées d&apos;encaissement (Orange Money, Wave, Moov Money,
                  IBAN).
                </li>
                <li>
                  <strong>Données de facturation</strong> : fiches clients, factures, reçus, factures proforma et
                  historique des paiements enregistrés.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">3. Finalité et utilisation des données</h2>
              <p className="mt-1.5">
                Vos données sont utilisées exclusivement pour fournir le service de facturation : création et
                sauvegarde de vos documents, génération de PDF A4, gestion de votre fichier clients, suivi de
                trésorerie et encaissement en ligne via les agrégateurs que vous activez (PayDunya ou CinetPay). Nous ne
                vendons ni ne louons jamais vos données à des tiers.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">4. Hébergement et sécurité</h2>
              <p className="mt-1.5">
                Toutes les communications sont chiffrées en HTTPS (TLS). Les données sont hébergées sur{" "}
                <strong>Supabase</strong> (PostgreSQL avec isolation multi-tenant par Row Level Security) et
                l&apos;application est servie par <strong>Vercel</strong>. Les paiements en ligne sont traités
                directement par <strong>PayDunya</strong> ou <strong>CinetPay</strong> ; Kanakomo Factures ne stocke
                aucun numéro de carte bancaire ni code secret Mobile Money.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">5. Conservation et suppression du compte</h2>
              <p className="mt-1.5">
                Vos données sont conservées tant que votre compte reste actif. Vous pouvez demander à tout moment la
                suppression définitive de votre compte et de l&apos;ensemble des données associées depuis notre page
                dédiée :{" "}
                <Link href="/delete-account" className="font-medium text-neutral-900 underline">
                  africa-facture.com/delete-account
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">6. Contact</h2>
              <p className="mt-1.5">
                Pour exercer vos droits d&apos;accès, de rectification ou de suppression :{" "}
                <a href="mailto:kanakomomohamed05@gmail.com" className="font-medium text-neutral-900 underline">
                  kanakomomohamed05@gmail.com
                </a>
                .
              </p>
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
}
