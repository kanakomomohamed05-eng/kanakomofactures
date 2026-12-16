"use client";

import { useEffect, useRef } from "react";
import { downloadInvoice } from "@/lib/invoice/download";

/** Triggers a clean PDF download once when ?print=1 is passed. */
export function AutoPrint({ invoiceId, invoiceNumber }: { invoiceId?: string; invoiceNumber?: string }) {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const timer = setTimeout(() => {
      downloadInvoice({ invoiceId, invoiceNumber });
      const url = new URL(window.location.href);
      url.searchParams.delete("print");
      window.history.replaceState({}, "", url.toString());
    }, 250);
    return () => clearTimeout(timer);
  }, [invoiceId, invoiceNumber]);

  return null;
}
