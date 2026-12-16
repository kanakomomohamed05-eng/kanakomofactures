import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/card";
import { SupportContent } from "@/components/support/support-content";
import { getCurrentUser } from "@/lib/data";

export const metadata: Metadata = { title: "Aide et support" };

export default async function SupportPage() {
  const user = await getCurrentUser();
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
      <PageHeader
        title="Aide et support"
        description="Guides rapides, réponses aux questions fréquentes et contact direct."
      />
      <SupportContent userEmail={user.email} userName={user.fullName} />
    </div>
  );
}
