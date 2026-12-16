import { PageHeaderSkeleton, Skeleton, StatCardSkeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="px-4 py-6 sm:px-8">
      <PageHeaderSkeleton />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Skeleton className="h-72 rounded-lg xl:col-span-2" />
        <Skeleton className="h-72 rounded-lg" />
      </div>
      <Skeleton className="mt-4 h-64 rounded-lg" />
    </div>
  );
}
