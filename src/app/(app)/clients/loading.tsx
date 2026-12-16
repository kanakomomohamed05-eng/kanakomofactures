import { ClientsListSkeleton, PageHeaderSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function ClientsLoading() {
  return (
    <div className="px-5 py-6 sm:px-8">
      <PageHeaderSkeleton />
      <div className="rounded-xl border border-line bg-white">
        <div className="flex justify-end border-b border-line px-4 py-3">
          <Skeleton className="h-9 w-full rounded-lg sm:w-72" />
        </div>
        <ClientsListSkeleton rows={6} />
      </div>
    </div>
  );
}
