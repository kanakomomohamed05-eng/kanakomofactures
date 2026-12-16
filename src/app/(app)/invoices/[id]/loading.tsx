import { InvoiceDocumentSkeleton, PageHeaderSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function InvoiceDetailLoading() {
  return (
    <div className="px-5 py-6 sm:px-8">
      <Skeleton className="mb-4 h-4 w-40" />
      <PageHeaderSkeleton />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-xl bg-gray-50/70 px-3 py-8 sm:px-8">
          <InvoiceDocumentSkeleton />
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-white p-5 space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
          <div className="rounded-xl border border-line bg-white p-5 space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
