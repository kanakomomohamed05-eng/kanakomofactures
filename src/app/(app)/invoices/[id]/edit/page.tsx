import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { getInvoice, getOrganization, listClients } from "@/lib/data";
import { getProvisionalNumber } from "@/lib/data/queries";

export const metadata: Metadata = { title: "Modifier la facture" };

export default async function EditInvoicePage({ params }: { params: { id: string } }) {
  const invoice = await getInvoice(params.id);
  if (!invoice) notFound();

  const [organization, clients, provisionalNumber] = await Promise.all([
    getOrganization(),
    listClients(),
    getProvisionalNumber(),
  ]);

  return (
    <InvoiceForm
      mode="edit"
      invoiceId={invoice.id}
      organization={organization}
      clients={clients}
      provisionalNumber={invoice.status === "draft" ? provisionalNumber : invoice.number}
      defaultValues={{
        documentType: invoice.documentType ?? "invoice",
        clientId: invoice.clientId,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        items: invoice.items.map(({ description, quantity, unitPrice, taxRate }) => ({
          description,
          quantity,
          unitPrice,
          taxRate,
        })),
        hasDiscount: !!invoice.discount,
        discountType: invoice.discount?.type ?? "percent",
        discountValue: invoice.discount?.value ?? 0,
        notes: invoice.notes,
      }}
    />
  );
}
