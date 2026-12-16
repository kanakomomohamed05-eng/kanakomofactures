import { InvoiceTableSkeleton, PageHeaderSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function InvoicesLoading() {
  return (
    <div className="px-5 py-6 sm:px-8">
      <PageHeaderSkeleton />
      <div className="rounded-xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-20 shrink-0 rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-9 w-full rounded-lg lg:w-72" />
        </div>
        <InvoiceTableSkeleton rows={7} />
      </div>
    </div>
  );
}
