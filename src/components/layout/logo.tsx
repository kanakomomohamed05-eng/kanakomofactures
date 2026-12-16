import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex size-7 items-center justify-center rounded-md bg-neutral-900 text-white">
        <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden>
          <path d="M7 4h7l4 4v12H7z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 12h5M10 16h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="text-[16px] font-semibold tracking-tight text-neutral-900">
          kanakomo<span className="text-neutral-400">.</span>
        </span>
      )}
    </span>
  );
}
