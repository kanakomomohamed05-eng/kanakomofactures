import { InvoiceDocument, type InvoiceDocumentData } from "@/components/invoices/invoice-document";
import type { Client, Organization } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface InvoicePreviewProps {
  organization: Organization;
  client: Client | null;
  data: InvoiceDocumentData;
  className?: string;
}

/**
 * Printable A4 invoice preview (entreprise, client, lignes, total HT, TVA 18 %, total TTC en FCFA).
 * Marked with `.invoice-print-target` so `@media print` isolates and prints only this document.
 */
export function InvoicePreview({ organization, client, data, className }: InvoicePreviewProps) {
  return (
    <div className={cn("invoice-print-target", className)}>
      <InvoiceDocument organization={organization} client={client} data={data} />
    </div>
  );
}
