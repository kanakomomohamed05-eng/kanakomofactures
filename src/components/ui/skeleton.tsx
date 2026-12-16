import { cn } from "@/lib/utils";

/** Base shimmer block in Notion-style neutral gray. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-lg bg-gray-100", className)}
      {...props}
    />
  );
}

export function PageHeaderSkeleton({ hasActions = true }: { hasActions?: boolean }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      {hasActions && (
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-32 rounded-lg" />
          <Skeleton className="h-9 w-36 rounded-lg" />
        </div>
      )}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="size-8 rounded-lg" />
      </div>
      <Skeleton className="mt-4 h-7 w-36" />
      <Skeleton className="mt-2 h-3.5 w-24" />
    </div>
  );
}

export function ChartCardSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3.5 w-24" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-16" />
        </div>
      </div>
      <div className="mt-6 flex h-56 items-end justify-between gap-3 px-2">
        {[65, 42, 78, 55, 88, 60].map((h, i) => (
          <div key={i} className="flex flex-1 items-end justify-center gap-1.5">
            <Skeleton className="w-5 rounded-t-md" style={{ height: `${h}%` }} />
            <Skeleton className="w-5 rounded-t-md" style={{ height: `${Math.max(25, h - 22)}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatusBreakdownSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-1.5 h-3.5 w-20" />
      <Skeleton className="mt-5 h-2 w-full rounded-full" />
      <div className="mt-5 space-y-3.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-2 rounded-full" />
              <Skeleton className="h-3.5 w-20" />
            </div>
            <Skeleton className="h-3.5 w-6" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function InvoiceTableSkeleton({ rows = 5, compact = false }: { rows?: number; compact?: boolean }) {
  return (
    <>
      {/* Mobile card skeleton */}
      <div className="divide-y divide-gray-100 md:hidden">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-7 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="mt-3 flex items-center justify-between pl-9">
              <Skeleton className="h-4 w-24" />
              {!compact && <Skeleton className="h-3.5 w-20" />}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table skeleton */}
      <div className="hidden md:block">
        <div className="border-b border-line px-5 py-3">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-28" />
            {!compact && <Skeleton className="h-3.5 w-20" />}
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-16" />
          </div>
        </div>
        <div className="divide-y divide-gray-100">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <Skeleton className="h-4 w-28" />
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-7 rounded-full" />
                <Skeleton className="h-4 w-32" />
              </div>
              {!compact && <Skeleton className="h-4 w-20" />}
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function ClientsListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <>
      <div className="divide-y divide-gray-100 md:hidden">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
            <div className="mt-3 flex justify-between pl-12">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden divide-y divide-gray-100 md:block">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </>
  );
}

export function InvoiceDocumentSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[640px] rounded-lg border border-line bg-white px-6 py-8 sm:px-10">
      <div className="flex items-start justify-between border-b border-line pb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="size-14 rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-5 py-6 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="space-y-3 py-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
      <div className="ml-auto mt-4 w-56 space-y-2 border-t border-line pt-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-5 w-full" />
      </div>
    </div>
  );
}

export function InvoiceFormSkeleton() {
  return (
    <div className="grid min-h-full xl:grid-cols-2">
      <div className="space-y-6 px-5 py-6 sm:px-8 xl:border-r xl:border-line">
        <Skeleton className="h-4 w-40" />
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-9 w-36 rounded-xl" />
        </div>
        <Skeleton className="h-10 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
      <div className="hidden bg-gray-50/70 p-8 xl:block">
        <InvoiceDocumentSkeleton />
      </div>
    </div>
  );
}

export function SettingsFormSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <div className="flex gap-2 overflow-hidden lg:flex-col">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-lg lg:h-12 lg:w-full" />
        ))}
      </div>
      <div className="rounded-lg border border-line bg-white p-5">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="mt-1.5 h-3.5 w-72 max-w-full" />
        <Skeleton className="mt-5 h-20 w-full rounded-lg" />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-14 rounded-lg" />
          <Skeleton className="h-14 rounded-lg" />
          <Skeleton className="h-14 rounded-lg" />
          <Skeleton className="h-14 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function SupportSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-line bg-white p-5">
            <div className="flex items-start gap-3">
              <Skeleton className="size-8 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-lg border border-line bg-white p-5 lg:col-span-3">
          <Skeleton className="h-4 w-40" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
        </div>
        <div className="space-y-4 rounded-lg border border-line bg-white p-5 lg:col-span-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-14 w-full rounded-lg" />
          <Skeleton className="h-14 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

/** Complete skeleton for the Dashboard data sections (KPIs, chart, breakdown, recent invoices, top clients). */
export function DashboardDataSkeleton() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCardSkeleton />
        </div>
        <StatusBreakdownSkeleton />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="rounded-lg border border-line bg-white xl:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
          <div className="mt-3">
            <InvoiceTableSkeleton rows={5} compact />
          </div>
        </div>
        <div className="rounded-lg border border-line bg-white p-5">
          <Skeleton className="h-4 w-32" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/** Skeleton for the Invoices card (status tabs + search bar + responsive table/cards). */
export function InvoicesCardSkeleton() {
  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="flex flex-col gap-3 border-b border-line px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 shrink-0 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-9 w-full rounded-lg lg:w-72" />
      </div>
      <InvoiceTableSkeleton rows={6} />
    </div>
  );
}

/** Skeleton for the Clients card (count + search bar + responsive table/cards). */
export function ClientsCardSkeleton() {
  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <Skeleton className="hidden h-4 w-24 sm:block" />
        <Skeleton className="h-9 w-full rounded-lg sm:w-72" />
      </div>
      <ClientsListSkeleton rows={6} />
    </div>
  );
}
