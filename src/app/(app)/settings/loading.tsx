import { PageHeaderSkeleton, SettingsFormSkeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
      <PageHeaderSkeleton hasActions={false} />
      <SettingsFormSkeleton />
    </div>
  );
}
