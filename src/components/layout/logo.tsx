import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/pwa/icon-192x192.png"
        alt="Africa facture"
        className="size-7 shrink-0 rounded-md object-cover"
      />
      {!compact && (
        <span className="text-[16px] font-semibold tracking-tight text-neutral-900">
          Africa facture
        </span>
      )}
    </span>
  );
}
