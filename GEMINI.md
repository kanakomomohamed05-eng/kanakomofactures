# Kanakomo Factures — Contexte & Guide Projet (`GEMINI.md`)

**Kanakomo Factures** est un SaaS de facturation conçu pour les entrepreneurs d'Afrique francophone (zone UEMOA / CEMAC, montants en **FCFA entiers**, TVA **18 %** par défaut, moyens de paiement **Wave**, **Orange Money**, **MTN MoMo**, virement bancaire et espèces).

> **Règle de design obligatoire** : toute nouvelle page ou composant doit respecter strictement [.agents/rules/design-system.md](.agents/rules/design-system.md) (flat design strict, monochrome Notion-style, zéro `shadow-*`, zéro `primary-*`/`blue-*`/`indigo-*`/`sky-*`, skeleton loaders obligatoires et responsivité mobile-first dès 320 px).

---

## 1. Stack technique

| Couche | Technologies |
|---|---|
| Framework | **Next.js 14.2** (App Router, Server Components, Server Actions), **React 18**, **TypeScript** (`strict: true`, target `ES2017`) |
| Styles & UI | **Tailwind CSS 3.4**, `lucide-react`, `clsx`, `tailwind-merge`, `sonner` (toasts), polices locales `GeistVF` / `GeistMonoVF` |
| Formulaires & validation | `react-hook-form`, `@hookform/resolvers`, **Zod v4** |
| Graphiques & PDF | `recharts` (graphique revenus), `@media print` + `window.print()` via `downloadInvoice()` (et `@react-pdf/renderer` déjà prêt côté API) |
| Données actuelles | Store local mutable en mémoire (`globalThis.__kanakomoStoreV2`) dans `src/lib/data/` avec 26 factures et 22 clients de démo |
| Base cible (Phase 3/4) | **Supabase** (Postgres + Auth + Storage) — migration SQL + RLS déjà rédigées dans `supabase/migrations/0001_initial_schema.sql` |
| Tests | **Vitest** (37 tests unitaires sur calculs FCFA, formatage, statuts et schémas Zod) |
| Déploiement cible | **Vercel** |

---

## 2. Fonctionnalités implémentées

### Pages publiques & Auth
- **Landing page (`/`)** : proposition de valeur FCFA / TVA 18 % / Mobile Money, aperçu produit, 6 fonctionnalités, 3 étapes, tarifs Gratuit / Pro, footer.
- **Auth UI (`/login`, `/signup`, `/forgot-password`)** : écrans plats Notion-style prêts pour Supabase Auth avec accès direct mode démo vers `/dashboard`.

### Application (`/dashboard`, `/invoices`, `/clients`, `/settings`, `/support`)
- **Tableau de bord (`/dashboard`)** :
  - 4 cartes KPI (`Total des factures`, `Montant facturé`, `Montant payé`, `En attente` + part en retard).
  - Graphique `Facturé vs encaissé` sur 6 mois (Recharts monochrome).
  - Répartition par statut + meilleurs clients + tableau « Factures récentes » avec menu `⋯` permettant de changer le statut directement depuis le dashboard.
- **Liste des factures (`/invoices`)** :
  - Onglets de filtres par statut avec compteurs (`Toutes`, `Brouillons`, `Envoyées`, `En retard`, `Payées`, `Annulées`).
  - Recherche temps réel (`LiveSearchInput` synchronisé avec `?q=`, loupe animée au focus).
  - Pagination **20 éléments / page** (`Pagination`), total filtré, menu d'options `⋯` (`InvoiceRowMenu`) sur chaque ligne/carte.
- **Créer / Modifier une facture (`/invoices/new`, `/invoices/[id]/edit`)** :
  - Split-view : formulaire à gauche, aperçu A4 live (`InvoicePreview`) à droite avec toggle.
  - Sélecteur client custom avec recherche inline (`Dropdown`), calendriers français custom (`DatePicker`), lignes dynamiques (description, qté, TVA %, prix unitaire FCFA), remise (% ou montant fixe), calcul auto HT / TVA 18 % / TTC en FCFA entiers.
  - Protection **anti-doublon** (`savedIdRef` + `pendingRef`) : un double-clic ou second enregistrement met à jour la même facture.
  - Modale post-création : **Télécharger PDF**, **Retourner aux factures** ou **Voir le détail**.
- **Détail d'une facture (`/invoices/[id]`)** :
  - Rendu A4 (`InvoicePreview`), suivi du reste à encaisser, barre de progression, historique et paiements partiels/totaux (`Wave`, `Orange Money`, `MTN MoMo`, virement, espèces).
  - Actions : **Changer le statut** (menu déroulant instantané), **Modifier** (pré-rempli), **Télécharger PDF** (`downloadInvoice()`), **Dupliquer**, **Supprimer** (`ConfirmDialog`), **Encaisser**.
- **Clients (`/clients`, `/clients/[id]`)** :
  - Liste paginée (20/page) avec recherche temps réel, total facturé et reste dû.
  - Ajout / modification en modal (`ClientFormDialog` / `ClientRowMenu`), suppression avec `ConfirmDialog`, fiche client détaillée avec ses factures.
- **Paramètres (`/settings`)** :
  - Layout 2 colonnes Notion-style (desktop : nav latérale sticky ; mobile : barre d'onglets horizontale) : **Entreprise**, **Facturation**, **Paiements**, **Compte**.
  - Upload/suppression de logo (Data URL en local), aperçus en direct de l'en-tête facture, du prochain numéro et du pied de page Mobile Money / IBAN.
  - Modale personnalisée `Dialog` après enregistrement + répercussion immédiate sur toutes les factures (`revalidatePath("/", "layout")`).
- **Aide et support (`/support`)** : guides rapides, FAQ accordéon et formulaire de contact.

---

## 3. Structure des fichiers

```text
.agents/rules/design-system.md     # Règle workspace always_on (design system strict)
supabase/migrations/
  0001_initial_schema.sql          # Schéma Postgres multi-tenant, vue overdue, RLS
tests/unit/                        # calc.test.ts, format.test.ts, status.test.ts, validation.test.ts
src/
  app/
    page.tsx                       # Landing page publique
    layout.tsx / globals.css       # Root layout, viewport iPhone, @media print A4
    icon.svg / not-found.tsx
    (auth)/                        # login, signup, forgot-password
    (app)/
      layout.tsx                   # AppShell (sidebar desktop + topbar/drawer/tabbar mobile)
      actions.ts                   # Server Actions Zod + revalidatePath
      dashboard/                   # page.tsx + loading.tsx
      invoices/                    # page.tsx, new/, [id]/, [id]/edit/ (+ loading.tsx)
      clients/                     # page.tsx, [id]/ (+ loading.tsx)
      settings/                    # page.tsx + loading.tsx
      support/                     # page.tsx + loading.tsx
    api/invoices/[id]/pdf/route.ts # Route PDF serveur prête (@react-pdf/renderer)
  components/
    ui/                            # button, card, badge, field, controls, dialog (Portal),
                                   # confirm-dialog, dropdown, date-picker, action-menu,
                                   # live-search, pagination, skeleton
    layout/                        # app-shell.tsx, logo.tsx
    dashboard/                     # revenue-chart.tsx
    invoices/                      # invoice-form, invoice-document, invoice-preview,
                                   # invoice-pdf, invoice-table, invoice-actions,
                                   # invoice-row-menu, auto-print
    clients/                       # client-form-dialog, client-row-menu, client-delete-button
    settings/                      # settings-form.tsx
    support/                       # support-content.tsx
  lib/
    types.ts / utils.ts / format.ts / labels.ts
    validation/schemas.ts          # Schémas Zod (factures, clients, organisation)
    invoice/                       # calc.ts, status.ts, stats.ts, numbering.ts, download.ts
    data/                          # store.ts, seed.ts, index.ts, queries.ts
```

---

## 4. Décisions d'architecture & de design clés

1. **Arithmétique entière FCFA (`src/lib/invoice/calc.ts`)** : jamais de `float` pour les montants. Quantités et taux sont mis à l'échelle ×100 avec arrondi half-up ; les remises sont réparties au prorata par la méthode du plus fort reste. Ce module est la source unique de vérité (aperçu, actions, PDF).
2. **Statut « En retard » dérivé (`src/lib/invoice/status.ts`)** : jamais stocké en base. Une facture est affichée `overdue` si `status === "sent"`, `dueDate < today` et `outstanding > 0`.
3. **Couche d'accès découplée (`src/lib/data/index.ts`)** : les pages et Server Actions n'appellent que ces fonctions. Pour brancher Supabase (Phase 3), on remplace uniquement l'implémentation de `src/lib/data/index.ts` sans modifier les pages.
4. **Téléchargement PDF isolé (`src/lib/invoice/download.ts`)** : actuellement 100 % frontend via `window.print()` + `@media print` (`.invoice-print-target`). Pour basculer sur un PDF serveur Supabase, il suffit de modifier `downloadInvoice()`.
5. **Modales en Portal (`src/components/ui/dialog.tsx`)** : rendues dans `document.body` (`z-[100]`) pour éviter tout clipping par les conteneurs `overflow-x-auto` des tableaux. Toute confirmation destructive doit passer par `ConfirmDialog`.
6. **Design system Flat · Notion-style** : fond `#F7F7F5` (`bg-canvas`), cartes blanches `#FFFFFF`, bordures `#E5E5E5` (`border-line`), focus `#171717` (`border-neutral-900`), zéro `shadow-*`, zéro accent bleu, avatars monochromes, pills `rounded-full` pour les statuts, skeleton loaders sur chaque route.

---

## 5. Instructions pour un futur modèle IA

### Avant de coder
- Lire [.agents/rules/design-system.md](.agents/rules/design-system.md) et réutiliser les primitives existantes dans `src/components/ui/` (`Dropdown`, `DatePicker`, `ActionMenu`, `ConfirmDialog`, `Dialog`, `LiveSearchInput`, `Pagination`, `StatusBadge`, `Avatar`, `Skeleton`).
- Ne jamais utiliser `window.alert` / `window.confirm`, de `<select>` / `<input type="date">` natifs pour les champs métier, ni de spinners de chargement.
- Respecter le responsive mobile-first dès `320px` (iPhone SE) : `min-w-0`, `truncate`, `shrink-0`, cartes mobile (`md:hidden`) + tableau desktop (`hidden md:block`), `overflow-x-clip`.

### Commandes de vérification obligatoires après toute modification
```bash
npm run typecheck   # tsc --noEmit (0 erreur)
npm run lint        # next lint (0 erreur / 0 warning)
npm test            # vitest run (tests unitaires)
```
Vérifier aussi qu'aucune classe interdite (`shadow-*`, `primary-*`, `blue-*`, `indigo-*`, `sky-*`) n'a été introduite dans `src/`.

### Prochaines étapes prévues (Phases 3, 4 et 6)
1. **Phase 3 (Supabase DB + Storage)** : installer `@supabase/supabase-js` et `@supabase/ssr`, pousser `supabase/migrations/0001_initial_schema.sql`, remplacer `src/lib/data/index.ts` par des requêtes Supabase RLS et stocker les logos dans le bucket `logos`.
2. **Phase 4 (Auth + Middleware)** : brancher `/login`, `/signup`, `/forgot-password` sur Supabase Auth, ajouter `middleware.ts` (rafraîchissement session + protection de `(app)`), et créer le parcours `/onboarding` (création de l'organisation).
3. **Phase 6 (Sécurité & Déploiement)** : vérifier Security Advisor Supabase, tests E2E Playwright, en-têtes HTTP de sécurité dans `next.config.mjs`, déploiement sur Vercel.
