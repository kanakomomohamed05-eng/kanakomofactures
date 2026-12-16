"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Live URL-synced search bar with animated magnifying glass on focus
 * and clear button. Resets pagination (`page`) when the query changes.
 */
export function LiveSearchInput({
  placeholder = "Rechercher…",
  ariaLabel = "Rechercher",
  className,
}: {
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [value, setValue] = useState(initialQ);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setValue(searchParams.get("q") ?? "");
  }, [searchParams]);

  const pushQuery = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const trimmed = next.trim();
    if (trimmed) {
      params.set("q", trimmed);
    } else {
      params.delete("q");
    }
    params.delete("page");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleChange = (next: string) => {
    setValue(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => pushQuery(next), 180);
  };

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timerRef.current) clearTimeout(timerRef.current);
        pushQuery(value);
      }}
      className={cn(
        "group flex h-9 w-full items-center rounded-lg border border-line bg-white px-3 transition-colors duration-200 focus-within:border-neutral-900",
        className,
      )}
    >
      <Search className="mr-2 size-4 shrink-0 text-neutral-400 transition-all duration-200 ease-out group-focus-within:-rotate-12 group-focus-within:scale-110 group-focus-within:text-neutral-900" />
      <input
        type="text"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
      />
      {value && (
        <button
          type="button"
          aria-label="Effacer la recherche"
          onClick={() => {
            setValue("");
            pushQuery("");
          }}
          className="ml-1 rounded p-0.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
        >
          <X className="size-3.5" />
        </button>
      )}
    </form>
  );
}
