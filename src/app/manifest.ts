import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Africa facture",
    short_name: "Africa facture",
    description: SITE_DESCRIPTION,
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    dir: "ltr",
    lang: "fr",
    background_color: "#F7F7F5",
    theme_color: "#171717",
    categories: ["business", "finance", "productivity"],
    icons: [
      {
        src: "/pwa/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Nouvelle facture",
        short_name: "Facture",
        description: "Créer une facture, un reçu ou une proforma en FCFA",
        url: "/invoices/new",
        icons: [{ src: "/pwa/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Tableau de bord",
        short_name: "Dashboard",
        description: "Suivre vos encaissements en temps réel",
        url: "/dashboard",
        icons: [{ src: "/pwa/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Clients",
        short_name: "Clients",
        description: "Gérer vos clients et leurs soldes",
        url: "/clients",
        icons: [{ src: "/pwa/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
