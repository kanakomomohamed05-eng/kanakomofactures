import React from "react";
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { computeInvoiceTotals } from "@/lib/invoice/calc";
import { formatDate, formatFCFA, formatQuantity } from "@/lib/format";
import { ALL_ONLINE_CHANNELS, DOCUMENT_TYPE_HEADINGS, DOCUMENT_TYPE_LABELS, ONLINE_CHANNEL_META } from "@/lib/labels";
import type { Client, DocumentType, Invoice, Organization } from "@/lib/types";
import { initials } from "@/lib/utils";

/** Helvetica in PDF uses ASCII space cleanly; replace NBSP with regular space. */
function pdfFCFA(amount: number): string {
  return formatFCFA(amount).replace(/\u00A0/g, " ");
}

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: "#3F3F46",
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    paddingBottom: 18,
  },
  title: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: "#171717",
    letterSpacing: 1,
  },
  numberRow: {
    marginTop: 6,
    fontSize: 9.5,
    color: "#737373",
  },
  numberValue: {
    fontFamily: "Helvetica-Bold",
    color: "#171717",
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#171717",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
  },
  logoImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    objectFit: "cover",
  },
  metaGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
    gap: 24,
  },
  metaCol: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 8.5,
    color: "#737373",
    marginBottom: 3,
  },
  metaBold: {
    fontFamily: "Helvetica-Bold",
    color: "#171717",
    marginBottom: 2,
  },
  metaLine: {
    marginBottom: 1.5,
  },
  datesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    gap: 24,
  },
  sectionLabel: {
    marginTop: 22,
    marginBottom: 6,
    fontSize: 8.5,
    color: "#737373",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F7F7F5",
    borderRadius: 4,
    paddingVertical: 7,
    paddingHorizontal: 8,
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: "#525252",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  colDesc: { flex: 3.2, paddingRight: 6 },
  colQty: { flex: 0.7, textAlign: "right" },
  colUnit: { flex: 1.4, textAlign: "right" },
  colTax: { flex: 0.8, textAlign: "right" },
  colTotal: { flex: 1.5, textAlign: "right", fontFamily: "Helvetica-Bold", color: "#171717" },
  totalsWrap: {
    marginTop: 18,
    alignItems: "flex-end",
  },
  totalsBox: {
    width: 240,
    backgroundColor: "#F7F7F5",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 6,
    padding: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  totalDivider: {
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    marginTop: 5,
    paddingTop: 7,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  grandLabel: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: "#171717",
  },
  grandValue: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: "#171717",
  },
  noteBox: {
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 6,
    padding: 10,
    fontSize: 8.5,
    color: "#525252",
  },
  footer: {
    marginTop: "auto",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    paddingTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    fontSize: 8.5,
  },
  footerTitle: {
    fontFamily: "Helvetica-Bold",
    color: "#171717",
    marginBottom: 3,
  },
  footerRight: {
    textAlign: "right",
    color: "#737373",
  },
});

export function InvoicePdfDocument({
  organization: org,
  client,
  invoice,
}: {
  organization: Organization;
  client: Client | null;
  invoice: Invoice;
}) {
  const totals = computeInvoiceTotals(invoice.items, invoice.discount);
  const pd = org.paymentDetails;
  const displayNumber = invoice.status === "draft" ? "BROUILLON" : invoice.number;
  const docType: DocumentType = invoice.documentType ?? "invoice";
  const heading = DOCUMENT_TYPE_HEADINGS[docType];
  const docLabel = DOCUMENT_TYPE_LABELS[docType];
  const issuerLabel = docType === "receipt" ? "Émis par :" : "Émise par :";
  const recipientLabel =
    docType === "receipt" ? "Reçu de :" : docType === "proforma" ? "Adressée à :" : "Facturée à :";
  const issueDateLabel = docType === "receipt" ? "Date du reçu :" : "Date d'émission :";
  const dueDateLabel =
    docType === "receipt"
      ? "Date de règlement :"
      : docType === "proforma"
        ? "Valable jusqu'au :"
        : "Date d'échéance :";
  const canRenderLogo =
    Boolean(org.logoUrl) &&
    (org.logoUrl!.startsWith("data:image/png") ||
      org.logoUrl!.startsWith("data:image/jpeg") ||
      /^https?:\/\/.+\.(png|jpe?g)(\?.*)?$/i.test(org.logoUrl!));
  const agg = pd.aggregator;
  const onlineEnabled = agg?.enabled !== false;
  const onlineChannels = agg?.channels && agg.channels.length > 0 ? agg.channels : ALL_ONLINE_CHANNELS;
  const onlineChannelList = onlineChannels.map((ch) => ONLINE_CHANNEL_META[ch].shortLabel).join(" · ");
  const hasPaymentMethods = Boolean(pd.wave || pd.orangeMoney || pd.moovMoney || pd.mtnMomo || pd.iban || onlineEnabled);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const payLink = siteUrl ? `${siteUrl}/pay/${invoice.id}` : "";

  return (
    <Document title={`${docLabel} ${displayNumber}`} author={org.legalName || org.name}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{heading}</Text>
            <Text style={styles.numberRow}>
              N° <Text style={styles.numberValue}>{displayNumber}</Text>
            </Text>
          </View>
          {canRenderLogo ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={org.logoUrl!} style={styles.logoImg} />
          ) : (
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>{initials(org.name)}</Text>
            </View>
          )}
        </View>

        {/* Billed by / Billed to */}
        <View style={styles.metaGrid}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>{issuerLabel}</Text>
            <Text style={styles.metaBold}>{org.legalName || org.name}</Text>
            {org.email && <Text style={styles.metaLine}>{org.email}</Text>}
            {org.phone && <Text style={styles.metaLine}>{org.phone}</Text>}
            <Text style={styles.metaLine}>{[org.address, org.city, org.country].filter(Boolean).join(", ")}</Text>
            {org.taxId && <Text style={styles.metaLine}>{org.taxId}</Text>}
            {org.rccm && <Text style={styles.metaLine}>RCCM {org.rccm}</Text>}
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>{recipientLabel}</Text>
            {client ? (
              <>
                <Text style={styles.metaBold}>{client.name}</Text>
                {client.email && <Text style={styles.metaLine}>{client.email}</Text>}
                {client.phone && <Text style={styles.metaLine}>{client.phone}</Text>}
                <Text style={styles.metaLine}>
                  {[client.address, client.city, client.country].filter(Boolean).join(", ")}
                </Text>
                {client.taxId && <Text style={styles.metaLine}>{client.taxId}</Text>}
              </>
            ) : (
              <Text style={styles.metaLine}>—</Text>
            )}
          </View>
        </View>

        {/* Dates */}
        <View style={styles.datesRow}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>{issueDateLabel}</Text>
            <Text style={styles.metaBold}>{formatDate(invoice.issueDate)}</Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>{dueDateLabel}</Text>
            <Text style={styles.metaBold}>{formatDate(invoice.dueDate)}</Text>
          </View>
        </View>

        {/* Line items */}
        <Text style={styles.sectionLabel}>Articles / Prestations :</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.colDesc}>Désignation</Text>
          <Text style={styles.colQty}>Qté</Text>
          <Text style={styles.colUnit}>P.U.</Text>
          <Text style={styles.colTax}>TVA</Text>
          <Text style={styles.colTotal}>Montant HT</Text>
        </View>
        {invoice.items.map((item, i) => (
          <View key={item.id ?? i} style={styles.tableRow} wrap={false}>
            <Text style={styles.colDesc}>{item.description}</Text>
            <Text style={styles.colQty}>{formatQuantity(item.quantity)}</Text>
            <Text style={styles.colUnit}>{pdfFCFA(item.unitPrice)}</Text>
            <Text style={styles.colTax}>{item.taxRate}%</Text>
            <Text style={styles.colTotal}>{pdfFCFA(totals.lines[i]?.lineTotal ?? 0)}</Text>
          </View>
        ))}

        {/* Totals */}
        <View style={styles.totalsWrap} wrap={false}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text>Sous-total HT</Text>
              <Text>{pdfFCFA(totals.subtotal)}</Text>
            </View>
            {totals.discount > 0 && (
              <View style={styles.totalRow}>
                <Text>Remise{invoice.discount?.type === "percent" ? ` (${invoice.discount.value}%)` : ""}</Text>
                <Text>-{pdfFCFA(totals.discount)}</Text>
              </View>
            )}
            {totals.taxByRate.length === 0 ? (
              <View style={styles.totalRow}>
                <Text>TVA</Text>
                <Text>{pdfFCFA(0)}</Text>
              </View>
            ) : (
              totals.taxByRate.map((t) => (
                <View key={t.rate} style={styles.totalRow}>
                  <Text>TVA {t.rate}%</Text>
                  <Text>{pdfFCFA(t.tax)}</Text>
                </View>
              ))
            )}
            <View style={styles.totalDivider}>
              <Text style={styles.grandLabel}>Total TTC</Text>
              <Text style={styles.grandValue}>{pdfFCFA(totals.total)}</Text>
            </View>
          </View>
        </View>

        {/* Note */}
        {invoice.notes ? (
          <View style={styles.noteBox} wrap={false}>
            <Text>Note : {invoice.notes}</Text>
          </View>
        ) : null}

        {/* Footer */}
        <View style={styles.footer} wrap={false}>
          <View>
            {hasPaymentMethods && (
              <>
                <Text style={styles.footerTitle}>Modalités de paiement</Text>
                {onlineEnabled && <Text>Paiement en ligne : {onlineChannelList}</Text>}
                {onlineEnabled && payLink && <Text>Lien : {payLink}</Text>}
                {pd.orangeMoney && <Text>Orange Money : {pd.orangeMoney}</Text>}
                {pd.wave && <Text>Wave : {pd.wave}</Text>}
                {pd.moovMoney && <Text>Moov Money : {pd.moovMoney}</Text>}
                {pd.mtnMomo && <Text>MTN MoMo : {pd.mtnMomo}</Text>}
                {pd.iban && (
                  <Text>
                    Virement{pd.bankName ? ` (${pd.bankName})` : ""} : {pd.iban}
                  </Text>
                )}
              </>
            )}
          </View>
          <View style={styles.footerRight}>
            {org.rccm && <Text>RCCM {org.rccm}</Text>}
            <Text>Montants exprimés en francs CFA</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
