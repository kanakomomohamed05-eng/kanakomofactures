import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Conditions générales d'utilisation du service Kanakomo Factures (africa-facture.com).",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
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
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Conditions d&apos;utilisation</h1>
          <p className="mt-1 text-xs text-neutral-500">Dernière mise à jour : décembre 2026 · Kanakomo Factures</p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-700">
            <section>
              <h2 className="text-base font-semibold text-neutral-900">1. Objet</h2>
              <p className="mt-1.5">
                Kanakomo Factures fournit un outil en ligne permettant aux entrepreneurs et entreprises d&apos;éditer
                des factures, reçus et factures proforma en FCFA et de suivre leurs encaissements.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">2. Responsabilité de l&apos;utilisateur</h2>
              <p className="mt-1.5">
                L&apos;utilisateur reste seul responsable de l&apos;exactitude des informations fiscales, légales
                (NINEA, RCCM, IFU, NCC, taux de TVA) et comptables figurant sur les documents qu&apos;il émet.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">3. Paiements en ligne</h2>
              <p className="mt-1.5">
                Les paiements en ligne proposés via les liens de facture sont exécutés par les prestataires tiers
                configurés par le marchand (PayDunya ou CinetPay) sous leurs propres conditions générales.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">4. Support & contact</h2>
              <p className="mt-1.5">
                Pour toute question ou assistance :{" "}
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
