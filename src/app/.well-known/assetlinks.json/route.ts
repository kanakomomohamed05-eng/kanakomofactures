import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DEFAULT_PACKAGE_NAME = "com.facture_kanakomo_boutique.twa";

/**
 * Digital Asset Links for Android Trusted Web Activity (Google Play TWA).
 * Allows `com.facture_kanakomo_boutique.twa` to open Kanakomo Factures full-screen
 * without the Chrome address bar once `ANDROID_TWA_SHA256_FINGERPRINTS` is configured.
 */
export function GET() {
  const packageName = (process.env.ANDROID_TWA_PACKAGE_NAME || DEFAULT_PACKAGE_NAME).trim();
  const rawFingerprints = process.env.ANDROID_TWA_SHA256_FINGERPRINTS || "";
  const fingerprints = rawFingerprints
    .split(",")
    .map((fp) => fp.trim().toUpperCase())
    .filter(Boolean);

  const payload = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: packageName,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
