import { AppShell } from "@/components/layout/app-shell";
import { getCurrentUser, getOrganization } from "@/lib/data";

// Pages depend on "today" (overdue status) and, later, on the signed-in user.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, org] = await Promise.all([getCurrentUser(), getOrganization()]);
  return (
    <AppShell user={{ fullName: user.fullName, email: user.email, organizationName: org.name }}>
      {children}
    </AppShell>
  );
}
