import { cn, initials } from "@/lib/utils";
import type { DisplayStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/invoice/status";

/** Flat Notion-style rounded pills with soft fills and crisp dots. */
const statusStyles: Record<DisplayStatus, string> = {
  draft: "bg-neutral-100 text-neutral-600",
  sent: "bg-neutral-200/75 text-neutral-800",
  paid: "bg-emerald-100/80 text-emerald-800",
  overdue: "bg-red-100/80 text-red-700",
  cancelled: "bg-neutral-100 text-neutral-400 line-through",
};

const dotStyles: Record<DisplayStatus, string> = {
  draft: "bg-neutral-400",
  sent: "bg-neutral-700",
  paid: "bg-emerald-600",
  overdue: "bg-red-500",
  cancelled: "bg-neutral-300",
};

export function StatusBadge({ status, className }: { status: DisplayStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium leading-none",
        statusStyles[status],
        className,
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", dotStyles[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}

/** Monochrome flat Notion-style avatar. */
export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-neutral-100 font-medium text-neutral-700",
        size === "sm" && "size-7 text-[11px]",
        size === "md" && "size-9 text-xs",
        size === "lg" && "size-12 text-sm",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
