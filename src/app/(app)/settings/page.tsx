import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/card";
import { SettingsForm } from "@/components/settings/settings-form";
import { getCurrentUser, getOrganization, getPaymentCredentialsStatus } from "@/lib/data";

export const metadata: Metadata = { title: "Paramètres" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [organization, user, credentialsStatus] = await Promise.all([
    getOrganization(),
    getCurrentUser(),
    getPaymentCredentialsStatus(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
      <PageHeader
        title="Paramètres"
        description="Gérez votre entreprise, vos règles de facturation et vos moyens d'encaissement."
      />
      <SettingsForm organization={organization} user={user} credentialsStatus={credentialsStatus} />
    </div>
  );
}
