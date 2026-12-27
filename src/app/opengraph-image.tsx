import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Kanakomo Factures — Facturation simple en FCFA pour entrepreneurs africains";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Dynamic 1200x630 OpenGraph preview card (WhatsApp, LinkedIn, X/Twitter, Facebook, Slack, Telegram).
 * Matches Kanakomo's flat Notion-style monochrome aesthetic (#F7F7F5 canvas, #171717 ink, #E5E5E5 borders).
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#F7F7F5",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          color: "#171717",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "44px",
        }}
      >
        {/* Left column: Brand + headline + pills */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, maxWidth: "640px" }}>
          {/* Brand mark */}
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#171717",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: "24px",
                fontWeight: 700,
              }}
            >
              K
            </div>
            <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              kanakomo.
            </div>
            <div
              style={{
                marginLeft: "8px",
                padding: "6px 14px",
                borderRadius: "999px",
                border: "1px solid #E5E5E5",
                backgroundColor: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 600,
                color: "#525252",
                display: "flex",
              }}
            >
              UEMOA · CEMAC · FCFA
            </div>
          </div>

          {/* Headline */}
          <div
            style={{
              fontSize: "50px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#171717",
              display: "flex",
            }}
          >
            Factures, reçus &amp; proformas en FCFA.
          </div>

          {/* Subtitle */}
          <div
            style={{
              marginTop: "20px",
              fontSize: "22px",
              lineHeight: 1.45,
              color: "#525252",
              display: "flex",
            }}
          >
            TVA 18 % automatique, PDF A4 pro et paiement en ligne Orange Money, Wave, Moov Money &amp; Visa/Mastercard.
          </div>

          {/* Feature chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "30px" }}>
            {["Orange Money", "Wave", "Moov Money", "Visa / Mastercard", "PDF A4"].map((label) => (
              <div
                key={label}
                style={{
                  padding: "8px 16px",
                  borderRadius: "999px",
                  border: "1px solid #E5E5E5",
                  backgroundColor: "#FFFFFF",
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#171717",
                  display: "flex",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Flat Notion-style mini invoice preview card */}
        <div
          style={{
            width: "410px",
            height: "510px",
            borderRadius: "16px",
            border: "1px solid #E5E5E5",
            backgroundColor: "#FFFFFF",
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #E5E5E5",
                paddingBottom: "18px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "0.04em" }}>FACTURE</span>
                <span style={{ fontSize: "14px", color: "#737373", marginTop: "4px" }}>N° FAC-2026-0042</span>
              </div>
              <div
                style={{
                  padding: "6px 14px",
                  borderRadius: "999px",
                  backgroundColor: "#DCFCE7",
                  color: "#166534",
                  fontSize: "14px",
                  fontWeight: 700,
                  display: "flex",
                }}
              >
                Payée
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "22px" }}>
              {[
                { name: "Design identité visuelle", amount: "450 000 FCFA" },
                { name: "Développement site vitrine", amount: "650 000 FCFA" },
                { name: "Hébergement & maintenance", amount: "150 000 FCFA" },
              ].map((row) => (
                <div
                  key={row.name}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "15px",
                    paddingBottom: "10px",
                    borderBottom: "1px solid #F5F5F5",
                  }}
                >
                  <span style={{ color: "#404040" }}>{row.name}</span>
                  <span style={{ fontWeight: 600, color: "#171717" }}>{row.amount}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals box */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#F7F7F5",
              border: "1px solid #E5E5E5",
              borderRadius: "10px",
              padding: "16px 18px",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#525252" }}>
              <span>Sous-total HT</span>
              <span>1 250 000 FCFA</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#525252" }}>
              <span>TVA 18 %</span>
              <span>225 000 FCFA</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "18px",
                fontWeight: 700,
                color: "#171717",
                borderTop: "1px solid #E5E5E5",
                paddingTop: "10px",
                marginTop: "2px",
              }}
            >
              <span>Total TTC</span>
              <span>1 475 000 FCFA</span>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
