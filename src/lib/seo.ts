/**
 * Central SEO & GEO (Generative Engine Optimization) configuration for Kanakomo Factures.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";

  return raw.replace(/\/+$/, "");
}

export const SITE_NAME = "Kanakomo Factures";
export const SITE_SHORT_NAME = "Kanakomo";
export const SITE_TITLE = "Kanakomo — Logiciel de facturation en FCFA pour entrepreneurs africains";
export const SITE_DESCRIPTION =
  "Créez des factures, reçus et factures proforma en FCFA (TVA 18 %), encaissez par Orange Money, Wave, Moov Money (Mobicash) et Visa/Mastercard via PayDunya ou CinetPay, et gérez vos clients simplement.";

export const SITE_KEYWORDS = [
  "logiciel de facturation FCFA",
  "facturation Afrique francophone",
  "facture en ligne Mali",
  "facture en ligne Sénégal",
  "facture en ligne Côte d'Ivoire",
  "facture proforma FCFA",
  "reçu de paiement FCFA",
  "TVA 18 % UEMOA",
  "facturation UEMOA CEMAC",
  "paiement Orange Money facture",
  "paiement Wave facture",
  "paiement Moov Money Mobicash",
  "PayDunya facturation",
  "CinetPay facturation",
  "NINEA RCCM IFU NCC facture",
  "logiciel devis facture PME Afrique",
  "Kanakomo Factures",
];

export const LANDING_FAQ = [
  {
    question: "Kanakomo Factures est-il adapté aux entreprises du Mali, du Sénégal et de la zone UEMOA / CEMAC ?",
    answer:
      "Oui. Kanakomo est conçu nativement pour l'Afrique francophone : montants en FCFA entiers (XOF / XAF) sans erreur d'arrondi, TVA 18 % par défaut personnalisable par ligne, et prise en charge des identifiants légaux NINEA, RCCM, IFU et NCC.",
  },
  {
    question: "Puis-je créer des factures, des reçus et des factures proforma ?",
    answer:
      "Oui. En un clic dans le formulaire, vous choisissez entre Facture (FAC), Reçu (REC) et Facture proforma (PRO) avec numérotation automatique continue, aperçu A4 en temps réel et téléchargement PDF professionnel.",
  },
  {
    question: "Comment mes clients paient-ils par Orange Money, Wave, Moov Money ou carte bancaire ?",
    answer:
      "Chaque facture dispose d'un lien de paiement en ligne sécurisé (/pay/[id]) relié à votre propre compte PayDunya ou CinetPay. Vos clients paient via Orange Money, Wave, Moov Money (Mobicash) ou Visa/Mastercard et la facture passe automatiquement à Payée.",
  },
  {
    question: "L'argent encaissé arrive-t-il directement sur mon compte marchand ?",
    answer:
      "Oui. Dans Paramètres → Paiements, chaque entreprise connecte ses propres clés API PayDunya ou CinetPay ainsi que ses numéros Mobile Money / IBAN. Les paiements de vos clients sont crédités directement sur votre compte.",
  },
  {
    question: "Les factures PDF contiennent-elles mon logo et mes mentions légales ?",
    answer:
      "Oui. Votre logo, raison sociale, adresse, NINEA / RCCM, coordonnées Mobile Money et conditions de paiement sont automatiquement intégrés sur l'aperçu A4 et le fichier PDF généré sans filigrane.",
  },
  {
    question: "Combien coûte Kanakomo Factures ?",
    answer:
      "Le plan Gratuit à 0 FCFA/mois inclut jusqu'à 15 factures par mois, les clients illimités, la TVA 18 % et l'export PDF. Le plan Pro à 9 500 FCFA/mois débloque les documents illimités, le logo personnalisé et le support prioritaire.",
  },
] as const;
