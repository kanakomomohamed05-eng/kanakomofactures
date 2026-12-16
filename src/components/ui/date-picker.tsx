"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { formatDate, parseISODate, toISODate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];
const MONTH_FMT = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });

interface DatePickerProps {
  label?: string;
  required?: boolean;
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  min?: string;
  max?: string;
  align?: "left" | "right";
  placeholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

/** Builds a complete Monday-first calendar grid including muted adjacent-month days. */
function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const startOffset = (firstOfMonth.getUTCDay() + 6) % 7; // Mon=0..Sun=6

  const cells: CalendarCell[] = [];

  // Trailing days of previous month
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(year, month - 1, prevMonthDays - i));
    cells.push({ iso: toISODate(d), day: d.getUTCDate(), inCurrentMonth: false });
  }

  // Days of current month
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(Date.UTC(year, month, day));
    cells.push({ iso: toISODate(d), day, inCurrentMonth: true });
  }

  // Leading days of next month to complete the last week cleanly
  const remainder = cells.length % 7;
  if (remainder > 0) {
    const fill = 7 - remainder;
    for (let day = 1; day <= fill; day++) {
      const d = new Date(Date.UTC(year, month + 1, day));
      cells.push({ iso: toISODate(d), day, inCurrentMonth: false });
    }
  }

  return cells;
}

/**
 * Custom reusable French calendar picker inspired by Radian OS, adapted to flat Notion design:
 * - Black outline trigger with calendar icon + ChevronsUpDown
 * - Centered bold month/year with bordered < > buttons
 * - Adjacent month days in muted gray
 * - Today indicator with soft gray fill + subtle black dot
 * - Selected day in solid black (#171717) with white text
 */
export function DatePicker({
  label,
  required,
  value,
  onChange,
  min,
  max,
  align = "left",
  placeholder = "Choisir une date",
  error,
  hint,
  disabled,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const today = todayISO();

  const initialDate = value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseISODate(value) : parseISODate(today);
  const [viewYear, setViewYear] = useState(initialDate.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getUTCMonth());

  useEffect(() => {
    if (!open) return;
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const d = parseISODate(value);
      setViewYear(d.getUTCFullYear());
      setViewMonth(d.getUTCMonth());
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
  }, [open, value]);

  const cells = buildMonthGrid(viewYear, viewMonth);
  const monthRaw = MONTH_FMT.format(new Date(Date.UTC(viewYear, viewMonth, 1)));
  const monthTitle = monthRaw.charAt(0).toUpperCase() + monthRaw.slice(1);

  const stepMonth = (delta: number) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex min-h-[3.25rem] w-full flex-col justify-center rounded-lg border bg-white px-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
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
        <span className={cn("flex w-full items-center gap-2", label ? "pb-1.5" : "py-2")}>
          <CalendarDays
            className={cn("size-4 shrink-0 transition-colors", open ? "text-neutral-900" : "text-neutral-400")}
          />
          <span className={cn("min-w-0 flex-1 truncate text-sm", value ? "font-medium text-neutral-900" : "text-neutral-400")}>
            {value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : placeholder}
          </span>
          <ChevronsUpDown className={cn("size-3.5 shrink-0", open ? "text-neutral-900" : "text-neutral-400")} />
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Calendrier"
          className={cn(
            "absolute top-[calc(100%+6px)] z-50 w-[min(calc(100vw-2rem),19rem)] rounded-lg border border-neutral-900/15 bg-white p-3.5",
            align === "right" ? "right-0 sm:right-0" : "left-0",
          )}
        >
          {/* Header: <  Février 2026  > */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              aria-label="Mois précédent"
              className="flex size-8 items-center justify-center rounded-lg border border-line bg-white text-neutral-600 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="text-sm font-semibold text-neutral-900">{monthTitle}</span>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              aria-label="Mois suivant"
              className="flex size-8 items-center justify-center rounded-lg border border-line bg-white text-neutral-600 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="mb-1 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-1 text-[11px] font-medium text-neutral-400">
                {d}
              </span>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {cells.map((cell) => {
              const isSelected = cell.iso === value;
              const isToday = cell.iso === today;
              const isDisabled = (!!min && cell.iso < min) || (!!max && cell.iso > max);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                  className={cn(
                    "relative flex h-9 w-full flex-col items-center justify-center rounded-lg text-xs tabular transition-colors disabled:pointer-events-none disabled:opacity-25",
                    isSelected
                      ? "bg-neutral-900 font-semibold text-white"
                      : isToday
                        ? "bg-neutral-100 font-semibold text-neutral-900 hover:bg-neutral-200/80"
                        : cell.inCurrentMonth
                          ? "font-medium text-neutral-800 hover:bg-neutral-100 hover:text-neutral-900"
                          : "text-neutral-300 hover:bg-neutral-50 hover:text-neutral-500",
                  )}
                >
                  <span>{cell.day}</span>
                  {isToday && (
                    <span
                      className={cn(
                        "mt-0.5 size-1 rounded-full",
                        isSelected ? "bg-white" : "bg-neutral-900",
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
            <button
              type="button"
              onClick={() => {
                onChange(today);
                setOpen(false);
              }}
              className="rounded-md px-2 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
            >
              Aujourd&apos;hui
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-1 text-xs text-neutral-400 hover:text-neutral-900"
            >
              Fermer
            </button>
          </div>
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
