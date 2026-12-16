import type { Metadata } from "next";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { getOrganization, listClients } from "@/lib/data";
import { getProvisionalNumber } from "@/lib/data/queries";
import { addDays, todayISO } from "@/lib/format";

export const metadata: Metadata = { title: "Nouvelle facture" };

export default async function NewInvoicePage({ searchParams }: { searchParams: { client?: string } }) {
  const [organization, clients, provisionalNumber] = await Promise.all([
    getOrganization(),
    listClients(),
    getProvisionalNumber(),
  ]);
  const today = todayISO();
  const preselected = clients.some((c) => c.id === searchParams.client) ? searchParams.client! : "";

  return (
    <InvoiceForm
      mode="create"
      organization={organization}
      clients={clients}
      provisionalNumber={provisionalNumber}
      defaultValues={{
        documentType: "invoice",
        clientId: preselected,
        issueDate: today,
        dueDate: addDays(today, organization.paymentTermsDays),
        items: [{ description: "", quantity: 1, unitPrice: 0, taxRate: organization.defaultTaxRate }],
        hasDiscount: false,
        discountType: "percent",
        discountValue: 0,
        notes: organization.defaultNotes,
      }}
    />
  );
}
