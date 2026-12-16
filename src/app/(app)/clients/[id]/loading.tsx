import { InvoiceTableSkeleton, PageHeaderSkeleton, Skeleton, StatCardSkeleton } from "@/components/ui/skeleton";

export default function ClientDetailLoading() {
  return (
    <div className="px-5 py-6 sm:px-8">
      <Skeleton className="mb-4 h-4 w-36" />
      <PageHeaderSkeleton />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-white p-5 space-y-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-44" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-line bg-white">
        <div className="px-5 pt-5">
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="mt-3">
          <InvoiceTableSkeleton rows={4} />
        </div>
      </div>
    </div>
  );
}
