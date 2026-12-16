/**
 * Invoice PDF download helper.
 * - When `invoiceId` is provided: downloads the clean server-generated A4 PDF
 *   from `/api/invoices/[id]/pdf` (zero browser URL/date headers or footers).
 * - Otherwise (unsaved live preview): falls back to clean `@media print` with `@page { margin: 0 }`.
 */
export interface DownloadInvoiceOptions {
  /** Saved invoice ID for clean server-side PDF generation. */
  invoiceId?: string;
  /** Invoice number used as the suggested PDF filename (e.g. "FAC-2026-0013"). */
  invoiceNumber?: string;
}

export function downloadInvoice(options: DownloadInvoiceOptions = {}): void {
  if (typeof window === "undefined") return;

  const safeName = options.invoiceNumber?.trim().replace(/[^A-Za-z0-9-_]/g, "-");

  if (options.invoiceId) {
    const link = document.createElement("a");
    link.href = `/api/invoices/${encodeURIComponent(options.invoiceId)}/pdf`;
    link.download = `${safeName || `facture-${options.invoiceId}`}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const previousTitle = document.title;
  if (safeName) {
    document.title = safeName;
  }

  const restore = () => {
    document.title = previousTitle;
    window.removeEventListener("afterprint", restore);
  };

  window.addEventListener("afterprint", restore);
  window.print();
  // Fallback restore for browsers that do not fire afterprint reliably
  setTimeout(restore, 1000);
}
