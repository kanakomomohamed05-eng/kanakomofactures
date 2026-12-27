import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  FileText,
  ShieldCheck,
  Smartphone,
  Users,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { getSiteUrl, LANDING_FAQ, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/seo";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

const FEATURES = [
  {
    icon: FileText,
    title: "Factures en FCFA, zéro erreur",
    description:
      "Calculs en entiers FCFA sans centimes, TVA 18 % automatique par ligne, remises et numérotation continue sans doublon.",
  },
  {
    icon: Smartphone,
    title: "Pensé pour le Mobile Money",
    description:
      "Affichez vos numéros Wave, Orange Money, MTN MoMo et votre IBAN sur chaque facture et suivez les paiements partiels.",
  },
  {
    icon: BarChart3,
    title: "Tableau de bord clair",
    description:
      "Visualisez en un coup d'œil le montant facturé, encaissé, en attente et les factures en retard calculées automatiquement.",
  },
  {
    icon: Users,
    title: "Fichier clients centralisé",
    description:
      "Retrouvez les coordonnées, l'historique des factures et le solde restant dû de chaque client en un clic.",
  },
  {
    icon: Zap,
    title: "Aperçu A4 en temps réel",
    description:
      "Composez votre facture à gauche, voyez le rendu exact à droite et imprimez ou exportez en PDF instantanément.",
  },
  {
    icon: ShieldCheck,
    title: "Prêt pour votre comptabilité",
    description:
      "NINEA, RCCM, IFU, NCC, mentions légales et logo d'entreprise intégrés automatiquement sur tous vos documents.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Configurez votre entreprise",
    description: "Ajoutez votre logo, votre NINEA / RCCM, votre TVA par défaut et vos coordonnées Wave / Orange Money.",
  },
  {
    step: "02",
    title: "Créez votre facture en 30 secondes",
    description: "Sélectionnez un client, ajoutez vos lignes de prestations : les totaux et la TVA 18 % se calculent tout seuls.",
  },
  {
    step: "03",
    title: "Suivez vos encaissements",
    description: "Envoyez le PDF, enregistrez les acomptes ou règlements et gardez votre trésorerie sous contrôle.",
  },
];

const PLANS = [
  {
    name: "Gratuit",
    price: "0 FCFA",
    period: "/ mois",
    description: "Pour les freelances et indépendants qui démarrent.",
    highlighted: false,
    items: [
      "Jusqu'à 15 factures par mois",
      "Clients illimités",
      "Calcul TVA 18 % et aperçu A4 / PDF",
      "Suivi Wave, Orange Money & virement",
    ],
    cta: "Commencer gratuitement",
    href: "/signup",
  },
  {
    name: "Pro",
    price: "9 500 FCFA",
    period: "/ mois",
    description: "Pour les studios, agences et PME en croissance.",
    highlighted: true,
    items: [
      "Factures et devis illimités",
      "Logo et identité personnalisés",
      "Paiements partiels & relances",
      "Support prioritaire sous 24 h",
    ],
    cta: "Essayer le tableau de bord",
    href: "/dashboard",
  },
];

export default function LandingPage() {
  const siteUrl = getSiteUrl();

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl,
      logo: `${siteUrl}/icon.svg`,
      description: SITE_DESCRIPTION,
      areaServed: [
        "Mali",
        "Sénégal",
        "Côte d'Ivoire",
        "Burkina Faso",
        "Bénin",
        "Togo",
        "Niger",
        "Cameroun",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: siteUrl,
      inLanguage: "fr",
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "fr",
      url: siteUrl,
      description: SITE_DESCRIPTION,
      offers: [
        {
          "@type": "Offer",
          name: "Plan Gratuit",
          price: "0",
          priceCurrency: "XOF",
        },
        {
          "@type": "Offer",
          name: "Plan Pro",
          price: "9500",
          priceCurrency: "XOF",
        },
      ],
      featureList: [
        "Création de factures, reçus et factures proforma en FCFA (XOF / XAF)",
        "Calcul automatique en entiers FCFA et TVA 18 % par ligne",
        "Export PDF A4 professionnel sans filigrane",
        "Lien de paiement client en ligne via PayDunya et CinetPay (Orange Money, Wave, Moov Money, Visa/Mastercard)",
        "Gestion des clients, acomptes, relances et tableau de bord temps réel",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: LANDING_FAQ.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas text-neutral-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-8">
          <Link href="/" className="min-w-0 shrink-0">
            <Logo />
          </Link>
          <nav aria-label="Navigation" className="hidden items-center gap-6 text-sm text-neutral-600 md:flex">
            <a href="#fonctionnalites" className="transition-colors hover:text-neutral-900">
              Fonctionnalités
            </a>
            <a href="#comment-ca-marche" className="transition-colors hover:text-neutral-900">
              Comment ça marche
            </a>
            <a href="#tarifs" className="transition-colors hover:text-neutral-900">
              Tarifs
            </a>
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ButtonLink href="/login" variant="ghost" size="sm" className="px-2 sm:px-3">
              Connexion
            </ButtonLink>
            <ButtonLink href="/dashboard" size="sm" className="px-2.5 sm:px-3">
              <span className="sm:hidden">Ouvrir</span>
              <span className="hidden sm:inline">Ouvrir l&apos;app</span>
              <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </ButtonLink>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-8 sm:pb-16 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[11px] font-medium text-neutral-700 sm:text-xs">
              <span className="size-1.5 shrink-0 rounded-full bg-emerald-600" />
              <span>Zone UEMOA &amp; CEMAC · FCFA · TVA 18 %</span>
            </span>
            <h1 className="mt-5 break-words text-[26px] font-semibold leading-tight tracking-tight text-neutral-900 sm:text-5xl sm:leading-[1.1]">
              La facturation simple et pro pour les entrepreneurs africains.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-lg">
              Créez des factures propres en FCFA, calculez la TVA automatiquement et suivez vos paiements Wave, Orange
              Money ou virement bancaire depuis un seul tableau de bord.
            </p>
            <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3">
              <ButtonLink href="/dashboard" size="lg" className="w-full sm:w-auto">
                Accéder à la démo
                <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink href="/signup" variant="secondary" size="lg" className="w-full sm:w-auto">
                Créer un compte gratuit
              </ButtonLink>
            </div>
          </div>

          {/* Product preview mockup */}
          <Card className="mt-12 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-neutral-50 px-4 py-2.5 text-xs text-neutral-500">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-neutral-300" />
                <span className="size-2.5 rounded-full bg-neutral-300" />
                <span className="size-2.5 rounded-full bg-neutral-300" />
              </div>
              <span className="truncate font-mono text-[11px] text-neutral-500">app.kanakomo.sn/dashboard</span>
              <span className="w-10" />
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
              {[
                { label: "Total factures", value: "14", sub: "2 brouillons · 7 payées" },
                { label: "Montant facturé", value: "12 445 200 FCFA", sub: "Factures émises, TTC" },
                { label: "Montant payé", value: "8 254 700 FCFA", sub: "66 % encaissé" },
                { label: "En attente", value: "4 190 500 FCFA", sub: "dont 2 036 400 FCFA en retard" },
              ].map((kpi) => (
                <div key={kpi.label} className="min-w-0 rounded-lg border border-line bg-white p-4">
                  <p className="truncate text-xs font-medium text-neutral-500">{kpi.label}</p>
                  <p className="mt-2 truncate text-lg font-semibold tracking-tight text-neutral-900 tabular">
                    {kpi.value}
                  </p>
                  <p className="mt-1 truncate text-xs text-neutral-500">{kpi.sub}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                <span className="font-medium text-neutral-900">FAC-2026-0011 · Baobab Logistique</span>
                <div className="flex items-center gap-3 tabular">
                  <span className="font-semibold text-neutral-900">1 132 800 FCFA</span>
                  <StatusBadge status="paid" />
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Features */}
        <section id="fonctionnalites" className="border-t border-line bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Fonctionnalités</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
                Tout ce qu&apos;il faut pour facturer vite et être payé à temps.
              </h2>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <Card key={title} className="min-w-0 p-5">
                  <span className="flex size-8 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600">
                    <Icon className="size-4" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-neutral-900">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="comment-ca-marche" className="border-t border-line bg-canvas py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Comment ça marche</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
                Opérationnel en moins de 2 minutes.
              </h2>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {STEPS.map((item) => (
                <Card key={item.step} className="min-w-0 p-5">
                  <span className="inline-flex rounded-md border border-line bg-neutral-50 px-2 py-0.5 font-mono text-xs font-semibold text-neutral-700">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-neutral-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{item.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="tarifs" className="border-t border-line bg-white py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Tarifs transparents</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
                Démarrez gratuitement, évoluez à votre rythme.
              </h2>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
              {PLANS.map((plan) => (
                <Card
                  key={plan.name}
                  className={plan.highlighted ? "flex flex-col border-neutral-900 p-6" : "flex flex-col p-6"}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-neutral-900">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] font-medium text-white">
                        Populaire
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-neutral-500">{plan.description}</p>
                  <p className="mt-5 text-3xl font-semibold tracking-tight text-neutral-900 tabular">
                    {plan.price} <span className="text-sm font-normal text-neutral-500">{plan.period}</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm text-neutral-700">
                    {plan.items.map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5">
                        <Check className="size-4 shrink-0 text-neutral-900" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <ButtonLink
                      href={plan.href}
                      variant={plan.highlighted ? "primary" : "secondary"}
                      className="w-full"
                    >
                      {plan.cta}
                    </ButtonLink>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ (SEO + GEO) */}
        <section id="faq" aria-labelledby="faq-title" className="border-t border-line bg-canvas py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Questions fréquentes</p>
              <h2 id="faq-title" className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
                Tout savoir sur Kanakomo Factures.
              </h2>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2">
              {LANDING_FAQ.map((item) => (
                <Card key={item.question} className="p-5">
                  <h3 className="text-sm font-semibold text-neutral-900">{item.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">{item.answer}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-canvas py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-neutral-500 sm:flex-row sm:px-8">
          <Logo />
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/dashboard" className="hover:text-neutral-900">
              Tableau de bord
            </Link>
            <Link href="/privacy" className="hover:text-neutral-900">
              Confidentialité
            </Link>
            <Link href="/terms" className="hover:text-neutral-900">
              Conditions
            </Link>
            <Link href="/delete-account" className="hover:text-neutral-900">
              Supprimer mon compte
            </Link>
            <Link href="/login" className="hover:text-neutral-900">
              Connexion
            </Link>
          </div>
          <p>© {new Date().getFullYear()} Kanakomo Factures</p>
        </div>
      </footer>
    </div>
  );
}
