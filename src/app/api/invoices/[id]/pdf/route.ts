import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { getClient, getInvoice, getOrganization } from "@/lib/data";
import { InvoicePdfDocument } from "@/components/invoices/invoice-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const invoice = await getInvoice(params.id);
  if (!invoice) {
    return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
  }

  const [organization, client] = await Promise.all([getOrganization(), getClient(invoice.clientId)]);
  const buffer = await renderToBuffer(InvoicePdfDocument({ organization, client, invoice }));

  const safeName = (invoice.status === "draft" ? `brouillon-${invoice.id}` : invoice.number).replace(
    /[^A-Za-z0-9-_]/g,
    "-",
  );

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
