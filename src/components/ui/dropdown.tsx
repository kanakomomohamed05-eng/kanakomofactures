"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
  leading?: React.ReactNode;
}

interface DropdownProps {
  label?: string;
  required?: boolean;
  icon?: React.ReactNode;
  placeholder?: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

/** Highlights the matched search fragment in bold, inspired by Figma Dashboard UI Kit. */
function HighlightedLabel({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-semibold text-neutral-900">{text.slice(idx, idx + q.length)}</strong>
      {text.slice(idx + q.length)}
    </>
  );
}

/**
 * Reusable flat Notion-style Dropdown / Combobox.
 * - Black outline when open (`border-neutral-900`)
 * - Inline search right inside the trigger when `searchable`
 * - Keyboard navigation (ArrowDown / ArrowUp / Enter / Escape)
 * - Highlighted match + checkmark on selected item
 */
export function Dropdown({
  label,
  required,
  icon,
  placeholder = "Sélectionner…",
  options,
  value,
  onChange,
  searchable = false,
  searchPlaceholder = "Tapez pour filtrer…",
  emptyText = "Aucun résultat",
  error,
  hint,
  disabled,
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value) ?? null;

  const filtered = query.trim()
    ? options.filter((o) => {
        const q = query.trim().toLowerCase();
        return o.label.toLowerCase().includes(q) || (o.sublabel?.toLowerCase().includes(q) ?? false);
      })
    : options;

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    if (searchable) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, searchable]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) {
        onChange(target.value);
        setOpen(false);
      }
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)} onKeyDown={handleKeyDown}>
      {/* Trigger shell with crisp black outline when active */}
      <div
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        tabIndex={searchable && open ? -1 : 0}
        onClick={() => {
          if (disabled) return;
          setOpen((o) => (searchable ? true : !o));
        }}
        className={cn(
          "flex min-h-[3.25rem] w-full cursor-pointer flex-col justify-center rounded-lg border bg-white px-3 text-left transition-colors",
          disabled && "pointer-events-none opacity-60",
          open
            ? "border-neutral-900 ring-1 ring-neutral-900"
            : error
              ? "border-red-400"
              : "border-line hover:border-neutral-400",
        )}
      >
        {label && (
          <span className="pt-1.5 text-[11px] font-medium leading-4 text-neutral-500">
            {label}
            {required && <span className="text-red-500">*</span>}
          </span>
        )}
        <div className={cn("flex w-full items-center gap-2", label ? "pb-1.5" : "py-2")}>
          {searchable && open ? (
            <>
              {icon && <span className="shrink-0 text-neutral-900 [&_svg]:size-4">{icon}</span>}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={selected ? selected.label : searchPlaceholder}
                aria-label={label ?? placeholder}
                className="min-w-0 flex-1 bg-transparent text-sm font-medium text-neutral-900 placeholder:font-normal placeholder:text-neutral-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Effacer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </>
          ) : (
            <>
              {selected?.leading ? (
                <span className="shrink-0">{selected.leading}</span>
              ) : icon ? (
                <span className="shrink-0 text-neutral-400 [&_svg]:size-4">{icon}</span>
              ) : null}
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-sm",
                  selected ? "font-medium text-neutral-900" : "text-neutral-400",
                )}
              >
                {selected ? selected.label : placeholder}
              </span>
            </>
          )}
          <ChevronDown
            onClick={(e) => {
              if (disabled) return;
              e.stopPropagation();
              setOpen((o) => !o);
            }}
            className={cn(
              "size-4 shrink-0 text-neutral-400 transition-transform duration-200",
              open && "rotate-180 text-neutral-900",
            )}
          />
        </div>
      </div>

      {/* Flat dropdown panel */}
      {open && (
        <div
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-lg border border-neutral-900/15 bg-white p-1.5"
        >
          <ul className="max-h-64 space-y-0.5 overflow-y-auto">
            {filtered.length === 0 ? (
              <li className="px-3 py-5 text-center text-xs text-neutral-400">{emptyText}</li>
            ) : (
              filtered.map((option, idx) => {
                const isSelected = option.value === value;
                const isActive = idx === activeIndex;
                return (
                  <li key={option.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onChange(option.value);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors",
                        isSelected
                          ? "bg-neutral-100 font-medium text-neutral-900"
                          : isActive
                            ? "bg-neutral-50 text-neutral-900"
                            : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
                      )}
                    >
                      {option.leading && <span className="shrink-0">{option.leading}</span>}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">
                          <HighlightedLabel text={option.label} query={query} />
                        </span>
                        {option.sublabel && (
                          <span className="block truncate text-xs font-normal text-neutral-400">
                            {option.sublabel}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="size-4 shrink-0 text-neutral-900" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-neutral-500">{hint}</p>
      ) : null}
    </div>
  );
}
