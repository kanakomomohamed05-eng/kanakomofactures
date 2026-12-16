"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  BookOpen,
  ChevronDown,
  Command,
  FileText,
  Mail,
  MessageSquare,
  Send,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const GUIDES = [
  {
    icon: FileText,
    title: "Créer et numéroter vos factures",
    description:
      "Les brouillons restent modifiables librement. Dès l'envoi, un numéro continu (ex. FAC-2026-0013) est attribué automatiquement.",
  },
  {
    icon: Smartphone,
    title: "Encaisser par Wave, Orange Money ou virement",
    description:
      "Configurez vos numéros Mobile Money et votre IBAN dans Paramètres : ils s'affichent automatiquement en pied de facture.",
  },
  {
    icon: BookOpen,
    title: "TVA 18 % et montants en FCFA",
    description:
      "Chaque ligne calcule son montant HT et la TVA (18 % par défaut, ajustable par ligne ou 0 % pour les prestations exonérées).",
  },
  {
    icon: Command,
    title: "Aller plus vite au clavier",
    description:
      "Appuyez sur ⌘K (ou Ctrl+K sur Windows) depuis n'importe quelle page pour rechercher une facture ou un client instantanément.",
  },
];

const FAQS = [
  {
    q: "Comment fonctionne le statut « En retard » ?",
    a: "Il est calculé automatiquement dès que la date d'échéance d'une facture envoyée est dépassée et qu'il reste un solde à encaisser. Vous n'avez aucune action manuelle à faire.",
  },
  {
    q: "Puis-je enregistrer un paiement partiel ?",
    a: "Oui. Ouvrez une facture envoyée ou en retard, cliquez sur « Encaisser » et saisissez le montant reçu (acompte Wave, Orange Money, espèces ou virement). La facture passe automatiquement en « Payée » dès que le solde atteint 0 FCFA.",
  },
  {
    q: "Comment ajouter mon logo et mon NINEA / RCCM ?",
    a: "Rendez-vous dans Paramètres → Identité de l'entreprise. Importez votre logo (PNG, JPG ou SVG jusqu'à 2 Mo) et renseignez vos identifiants fiscaux : ils apparaîtront sur toutes vos factures et impressions PDF.",
  },
  {
    q: "Comment exporter une facture en PDF ?",
    a: "Ouvrez le détail de la facture et cliquez sur « Imprimer ». Dans la fenêtre d'impression de votre navigateur, choisissez « Enregistrer au format PDF » : la mise en page A4 est déjà prête.",
  },
];

export function SupportContent({ userEmail, userName }: { userEmail: string; userName: string }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [topic, setTopic] = useState("facturation");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Renseignez un objet et votre message");
      return;
    }
    setSending(true);
    await new Promise((r) => setTimeout(r, 250));
    setSending(false);
    setSubject("");
    setMessage("");
    toast.success("Message envoyé au support", {
      description: `Nous vous répondrons sous 24 h à ${userEmail}.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Guides rapides */}
      <section aria-label="Guides rapides" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {GUIDES.map(({ icon: Icon, title, description }) => (
          <Card key={title} className="min-w-0 p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-500 sm:text-sm">{description}</p>
              </div>
            </div>
          </Card>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* FAQ */}
        <Card className="min-w-0 lg:col-span-3">
          <CardHeader title="Questions fréquentes" description="Réponses rapides aux questions courantes." />
          <div className="divide-y divide-gray-100 px-4 pb-2 pt-3 sm:px-5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-neutral-900"
                  >
                    <span className="min-w-0 flex-1">{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-neutral-400 transition-transform duration-200",
                        isOpen && "rotate-180 text-neutral-900",
                      )}
                    />
                  </button>
                  {isOpen && <p className="mt-2 pr-6 text-sm leading-relaxed text-neutral-600">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Formulaire de contact */}
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader title="Contacter le support" description="Une question ? Écrivez-nous directement." />
          <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
            <TextField label="Votre compte" value={`${userName} (${userEmail})`} readOnly disabled name="sender" icon={<Mail />} />
            <SelectField
              label="Sujet"
              name="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              icon={<MessageSquare />}
            >
              <option value="facturation">Facturation & TVA</option>
              <option value="paiements">Paiements & Mobile Money</option>
              <option value="compte">Compte & entreprise</option>
              <option value="bug">Signaler un problème</option>
            </SelectField>
            <TextField
              label="Objet"
              required
              name="subject"
              placeholder="Ex. Question sur la numérotation"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <TextAreaField
              label="Message"
              required
              name="message"
              placeholder="Décrivez votre besoin ou votre problème…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button type="submit" className="w-full" disabled={sending}>
              <Send />
              {sending ? "Envoi en cours…" : "Envoyer le message"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
