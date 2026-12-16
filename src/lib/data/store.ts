import "server-only";
import type { Client, Invoice, Organization, UserProfile } from "@/lib/types";
import { seedClients, seedInvoices, seedOrganization, seedUser } from "./seed";

interface LocalStore {
  user: UserProfile;
  organization: Organization;
  clients: Client[];
  invoices: Invoice[];
}

const globalForStore = globalThis as unknown as { __kanakomoStoreV2?: LocalStore };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function getStore(): LocalStore {
  if (!globalForStore.__kanakomoStoreV2) {
    globalForStore.__kanakomoStoreV2 = {
      user: clone(seedUser),
      organization: clone(seedOrganization),
      clients: clone(seedClients),
      invoices: clone(seedInvoices),
    };
  }
  return globalForStore.__kanakomoStoreV2;
}
