import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Suppression de compte",
  description:
    "Comment demander la suppression définitive de votre compte Kanakomo Factures et de toutes vos données associées.",
  alternates: { canonical: "/delete-account" },
};

export default function DeleteAccountPage() {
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
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Suppression de compte et des données
          </h1>
          <p className="mt-1 text-xs text-neutral-500">Kanakomo Factures · africa-facture.com</p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-700">
            <p>
              Conformément aux exigences Google Play et à notre{" "}
              <Link href="/privacy" className="font-medium text-neutral-900 underline">
                politique de confidentialité
              </Link>
              , vous pouvez demander à tout moment la suppression complète et définitive de votre compte{" "}
              <strong>Kanakomo Factures</strong> ainsi que de toutes les données associées.
            </p>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">Comment effectuer votre demande</h2>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                <li>
                  Envoyez un email depuis l&apos;adresse utilisée lors de votre inscription à{" "}
                  <a
                    href="mailto:kanakomomohamed05@gmail.com?subject=Suppression%20de%20compte%20Kanakomo%20Factures"
                    className="font-medium text-neutral-900 underline"
                  >
                    kanakomomohamed05@gmail.com
                  </a>
                  .
                </li>
                <li>Indiquez comme objet : <strong>« Suppression de compte Kanakomo Factures »</strong>.</li>
                <li>Précisez le nom de votre entreprise afin que nous confirmions votre identité.</li>
              </ol>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">Données supprimées</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Votre profil utilisateur et identifiants d&apos;authentification.</li>
                <li>Les informations de votre entreprise, votre logo et vos clés API marchand.</li>
                <li>Tous vos clients, factures, reçus, factures proforma et historiques de paiements.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-neutral-900">Délai de traitement</h2>
              <p className="mt-1.5">
                Votre compte et l&apos;ensemble de vos données sont supprimés sous <strong>7 jours ouvrés</strong>{" "}
                maximum après réception de votre demande, avec confirmation par email. Aucune donnée personnelle
                n&apos;est conservée après suppression.
              </p>
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
}
