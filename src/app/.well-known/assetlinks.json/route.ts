import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DEFAULT_PACKAGE_NAME = "com.africafacture.twa";
const DEFAULT_SHA256_FINGERPRINTS = [
  "B9:CD:FC:BF:53:E1:8E:01:E6:CE:85:D3:B5:3B:7F:93:D5:77:65:F8:BF:EA:8E:E9:5A:A2:DD:3C:CF:C7:12:07",
  "31:CA:16:01:EB:FA:CA:85:0C:E3:9C:78:FB:6B:9B:1E:B6:6F:A6:AD:3F:A8:CD:E8:3B:45:47:B2:89:FE:23:C7",
];

/**
 * Digital Asset Links for Android Trusted Web Activity (Google Play TWA).
 * Allows `com.africafacture.twa` to open Africa facture full-screen
 * without the Chrome address bar.
 */
export function GET() {
  const packageName = (process.env.ANDROID_TWA_PACKAGE_NAME || DEFAULT_PACKAGE_NAME).trim();
  const rawFingerprints = process.env.ANDROID_TWA_SHA256_FINGERPRINTS || "";
  const envFingerprints = rawFingerprints
    .split(",")
    .map((fp) => fp.trim().toUpperCase())
    .filter(Boolean);

  const fingerprints = Array.from(
    new Set([...DEFAULT_SHA256_FINGERPRINTS, ...envFingerprints])
  );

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
