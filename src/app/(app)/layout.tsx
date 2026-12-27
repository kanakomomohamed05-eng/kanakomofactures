import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentUser, getOrganization } from "@/lib/data";

// Private authenticated workspace: never index in search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Pages depend on "today" (overdue status) and on the signed-in user.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, org] = await Promise.all([getCurrentUser(), getOrganization()]);
  return (
    <AppShell user={{ fullName: user.fullName, email: user.email, organizationName: org.name }}>
      {children}
    </AppShell>
  );
}
