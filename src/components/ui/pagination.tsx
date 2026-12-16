import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  hrefForPage: (page: number) => string;
  extraRight?: React.ReactNode;
}

export function Pagination({ page, pageSize, totalItems, hrefForPage, extraRight }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(totalItems, current * pageSize);

  // Build visible page numbers with ellipsis
  const pages: (number | "...")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - current) <= 1) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="tabular">
          Affichage <span className="font-medium text-neutral-900">{start}–{end}</span> sur{" "}
          <span className="font-medium text-neutral-900">{totalItems}</span>
        </span>
        {extraRight}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
          {current > 1 ? (
            <Link
              href={hrefForPage(current - 1)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-white px-2.5 font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            >
              <ChevronLeft className="size-3.5" />
              <span className="hidden sm:inline">Précédent</span>
            </Link>
          ) : (
            <span className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-neutral-50 px-2.5 text-neutral-300">
              <ChevronLeft className="size-3.5" />
              <span className="hidden sm:inline">Précédent</span>
            </span>
          )}

          {pages.map((p, idx) =>
            p === "..." ? (
              <span key={`dots_${idx}`} className="px-1.5 text-neutral-400">
                …
              </span>
            ) : (
              <Link
                key={p}
                href={hrefForPage(p)}
                aria-current={p === current ? "page" : undefined}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-md border text-xs font-medium tabular transition-colors",
                  p === current
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-line bg-white text-neutral-700 hover:border-neutral-900 hover:text-neutral-900",
                )}
              >
                {p}
              </Link>
            ),
          )}

          {current < totalPages ? (
            <Link
              href={hrefForPage(current + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-white px-2.5 font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            >
              <span className="hidden sm:inline">Suivant</span>
              <ChevronRight className="size-3.5" />
            </Link>
          ) : (
            <span className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-neutral-50 px-2.5 text-neutral-300">
              <span className="hidden sm:inline">Suivant</span>
              <ChevronRight className="size-3.5" />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
