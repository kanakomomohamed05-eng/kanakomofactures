import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const PRIVATE_PATHS = [
  "/dashboard",
  "/invoices",
  "/clients",
  "/settings",
  "/admin",
  "/support",
  "/onboarding",
  "/api/",
  "/auth/",
  "/pay/",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/signup", "/privacy", "/terms", "/delete-account", "/llms.txt", "/.well-known/assetlinks.json"],
        disallow: PRIVATE_PATHS,
      },
      // Explicit GEO allowance for major AI search & citation bots on public marketing & llms.txt
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Google-Extended",
          "Applebot-Extended",
        ],
        allow: ["/", "/llms.txt"],
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
