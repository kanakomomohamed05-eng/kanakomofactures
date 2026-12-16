---
trigger: always_on
description: Design system flat & Notion-style de Kanakomo Factures (couleurs, bordures, animations, composants, skeleton loaders et responsivité mobile-first).
---

# Kanakomo Factures — Design System (Flat · Notion-style)

Toute nouvelle page, section ou composant créé dans cette application **DOIT** respecter strictement ce design system, calqué sur le tableau de bord ([dashboard/page.tsx](src/app/(app)/dashboard/page.tsx)) et les primitives de [src/components/ui/](src/components/ui/).

---

## 1. Philosophie & Règles d'or

- **Flat design strict** : **aucune ombre portée** (`shadow-*` interdit sur les cartes, boutons, inputs, modals, sidebar, tooltips et documents). La hiérarchie visuelle repose uniquement sur la typographie, l'espacement et des bordures fines `1px`.
- **Monochrome Notion-style (gris, noir, blanc)** : **aucun contour, ring ou accent bleu** (`primary-*`, `blue-*`, `indigo-*`, `sky-*` interdits).
- **Couleurs sémantiques strictement limitées** :
  - `emerald` (`bg-emerald-100/80 text-emerald-800`, dot `bg-emerald-600`) → uniquement **Payée** / progression 100 %.
  - `red` (`bg-red-100/80 text-red-700`, dot `bg-red-500`, texte `text-red-600`) → uniquement **En retard** / erreur de validation / action destructive.
  - `amber` (`text-amber-700`) → uniquement indication textuelle discrète d'un solde restant dû.
- **Montants & chiffres** : toujours en `tabular` (`font-variant-numeric: tabular-nums`) et en **FCFA entiers** via `formatFCFA` / `formatFCFACompact` ([src/lib/format.ts](src/lib/format.ts)).

---

## 2. Tokens, Surfaces & Bordures

Définis dans [tailwind.config.ts](tailwind.config.ts) et [src/app/globals.css](src/app/globals.css) :

| Usage | Valeur / Classe |
|---|---|
| Fond global (`canvas`) | `#F7F7F5` (`bg-canvas`, off-white Notion sans teinte bleue) |
| Surface principale / carte | `#FFFFFF` (`bg-white`) |
| Bordure standard (`line`) | `#E5E5E5` (`border border-line`) |
| Bordure survol | `hover:border-neutral-300` |
| Bordure focus / active | `focus-within:border-neutral-900` (`#171717`, sans `ring-4` coloré) |
| Texte principal | `text-neutral-900` |
| Texte secondaire / labels | `text-neutral-600` / `text-neutral-500` |
| Texte discret / placeholder | `text-neutral-400` |
| Logo & Favicon | Carré arrondi noir `#171717` (`bg-neutral-900`) + icône blanche — identique sur desktop et mobile ([logo.tsx](src/components/layout/logo.tsx), [icon.svg](src/app/icon.svg)) |

### Rayons d'angle (`border-radius`)
- Cartes, inputs, champs, conteneurs de liste : `rounded-lg` (8 px)
- Conteneur principal desktop : `lg:rounded-xl` (12 px)
- Boutons `md` / `lg` / `icon` : `rounded-lg` · Boutons `sm` : `rounded-md` (6 px)
- Statuts (pills), avatars, dots, barres de progression : `rounded-full`

---

## 3. Composants standards (réutiliser avant de créer)

Toujours importer les primitives existantes dans `src/components/ui/` :

- **`Card` & `CardHeader`** ([card.tsx](src/components/ui/card.tsx)) :
  - `Card` = `rounded-lg border border-line bg-white` (zéro shadow).
  - `CardHeader` = `flex items-center justify-between gap-2 px-4 pt-4 sm:items-start sm:gap-4 sm:px-5 sm:pt-5` avec `min-w-0 flex-1` + `truncate` sur le titre/sous-titre et `shrink-0` sur `action`.
- **Cartes KPI (`StatCard`)** :
  - Grille `grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4`, chaque carte en `min-w-0 p-5`.
  - Icône dans un chip monochrome : `flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-gray-50 text-gray-600 [&_svg]:size-4`.
  - Valeur : `mt-3 truncate text-xl font-semibold leading-tight tracking-tight text-gray-900 tabular sm:text-[22px]`.
- **`Button` & `ButtonLink`** ([button.tsx](src/components/ui/button.tsx)) :
  - `primary` : `bg-neutral-900 text-white hover:bg-neutral-800 active:bg-neutral-950`
  - `secondary` : `border border-line bg-white text-neutral-800 hover:bg-neutral-100/80`
  - `ghost` (style Notion pour « Tout voir » et actions de carte) : `border border-line bg-white text-neutral-700 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white` (inversion noir/blanc au hover).
  - Taille `sm` compacte sur mobile : `h-7 px-2.5 text-xs gap-1 rounded-md sm:h-8 sm:px-3 sm:gap-1.5`.
- **Statuts en pills (`StatusBadge`)** ([badge.tsx](src/components/ui/badge.tsx)) :
  - Toujours `rounded-full px-2.5 py-1 text-xs font-medium leading-none` avec pastille `size-1.5 shrink-0 rounded-full`.
- **Avatars (`Avatar`)** ([badge.tsx](src/components/ui/badge.tsx)) :
  - Toujours monochromes : `rounded-full border border-line bg-neutral-100 font-medium text-neutral-700`.
- **Champs de formulaire (`TextField`, `SelectField`, `TextAreaField`)** ([field.tsx](src/components/ui/field.tsx)) :
  - Label intégré en haut à gauche (`text-[11px] font-medium text-gray-500`), bordure `border-line`, focus `focus-within:border-neutral-900`.
- **Graphiques (`RevenueChart`)** ([revenue-chart.tsx](src/components/dashboard/revenue-chart.tsx)) :
  - Barres monochromes (`#E5E7EB` série secondaire, `#18181B` série principale), grille `#F0F1F4`, tooltip plat (`border: "1px solid #E5E5E5"`, `boxShadow: "none"`, `borderRadius: 8`).

---

## 4. Micro-animations & Interactions

Les animations doivent être **rapides (`150–200ms`), fluides (`ease-out`) et subtiles** :

1. **Inversion au survol sur les boutons `ghost` (« Tout voir », etc.)** :
   - `transition-all duration-200` : fond blanc / texte noir → fond `#171717` / texte blanc.
   - Si le bouton contient une icône flèche (`ArrowRight`), ajouter `transition-transform duration-200 group-hover:translate-x-0.5`.
2. **Feedback tactile sur tous les boutons** : `active:scale-[0.98]`.
3. **Barre de recherche (sidebar & toolbars)** :
   - Conteneur avec `group` et `transition-colors duration-200 focus-within:border-neutral-900`.
   - Icône `<Search />` animée au focus : `transition-all duration-200 ease-out group-focus-within:-rotate-12 group-focus-within:scale-110 group-focus-within:text-neutral-900`.
   - Input toujours `min-w-0 flex-1` ; raccourci `<kbd>⌘K</kbd>` masqué sur mobile (`hidden lg:inline-block`).

---

## 5. Skeleton Loaders (OBLIGATOIRE)

- **Interdiction d'utiliser des spinners** pour le chargement de pages ou de blocs de données : utiliser uniquement des **skeleton loaders** neutres (`animate-pulse rounded-lg bg-gray-100`).
- Chaque nouveau composant affichant des données **DOIT** être accompagné de son skeleton dans [src/components/ui/skeleton.tsx](src/components/ui/skeleton.tsx), en respectant exactement les mêmes proportions et breakpoints mobile/desktop que le composant réel.
- Chaque nouvelle route App Router **DOIT** avoir son fichier `loading.tsx` composé à partir de ces skeletons.

---

## 6. Responsivité Mobile-First (OBLIGATOIRE)

- **Zéro débordement horizontal** à partir de `320px` :
  - Toujours mettre `min-w-0` sur les enfants flex/grid contenant du texte ou des inputs, `truncate` sur les libellés longs, `shrink-0` sur les icônes, badges et boutons d'action.
  - Ne jamais placer un bouton fermer (`X`) en `absolute` sur du contenu ; l'aligner dans un header flex (`flex items-center justify-between gap-2`).
- **Listes & tableaux de données** :
  - Sur mobile (`md:hidden`) : liste de cartes empilées (`divide-y divide-gray-100`) lisibles sans scroll horizontal.
  - Sur desktop (`hidden md:block`) : tableau structuré avec `overflow-x-auto`.
- **Navigation mobile** ([app-shell.tsx](src/components/layout/app-shell.tsx)) :
  - Top bar sticky (`h-14 lg:hidden`) + tiroir latéral `w-[min(85vw,18rem)] max-w-full overflow-y-auto overflow-x-hidden z-50` (fermable via `Échap` et clic extérieur) + barre d'onglets fixe en bas (`z-30 lg:hidden`) avec `pb-20 lg:pb-3` sur `<main>`.
  - Les boutons collants en bas de page (ex. formulaire de paramètres) doivent se placer au-dessus de la barre d'onglets mobile (`bottom-20 lg:bottom-3`).
- **Padding de page standard** : `px-4 py-6 sm:px-8`.

---

## 7. Checklist avant validation d'un composant ou d'une page

1. Aucune classe `shadow-*`, `primary-*`, `blue-*` ou `indigo-*`.
2. Bordures en `border-line`, focus en `border-neutral-900`.
3. Statuts affichés avec `StatusBadge` (pills `rounded-full`) et avatars monochromes `Avatar`.
4. Skeleton loader correspondant créé dans `skeleton.tsx` (et `loading.tsx` si nouvelle route).
5. Rendu vérifié mentalement/visuellement sur mobile (`360px`), tablette (`768px`) et desktop (`1280px+`) sans débordement ni texte coupé de façon cassée.
