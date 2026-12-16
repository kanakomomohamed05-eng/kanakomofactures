"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { parseISODate, toISODate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DashboardPeriodFilterProps {
  from: string;
  to: string;
  today: string;
}

function shiftDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toISODate(d);
}

function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

function startOfYear(iso: string): string {
  return `${iso.slice(0, 4)}-01-01`;
}

function sixMonthsAgo(iso: string): string {
  const d = parseISODate(iso);
  d.setUTCMonth(d.getUTCMonth() - 5);
  d.setUTCDate(1);
  return toISODate(d);
}

export function DashboardPeriodFilter({ from, to, today }: DashboardPeriodFilterProps) {
  const router = useRouter();

  const applyRange = (nextFrom: string, nextTo: string) => {
    const params = new URLSearchParams();
    if (nextFrom) params.set("from", nextFrom);
    if (nextTo) params.set("to", nextTo);
    const qs = params.toString();
    router.push(qs ? `/dashboard?${qs}` : "/dashboard");
  };

  const handleFromChange = (nextFrom: string) => {
    const adjustedTo = to && nextFrom > to ? nextFrom : to;
    applyRange(nextFrom, adjustedTo);
  };

  const handleToChange = (nextTo: string) => {
    const adjustedFrom = from && nextTo < from ? nextTo : from;
    applyRange(adjustedFrom, nextTo);
  };

  const presets: { id: string; label: string; from: string; to: string }[] = [
    { id: "all", label: "Tout", from: "", to: "" },
    { id: "month", label: "Ce mois", from: startOfMonth(today), to: today },
    { id: "30d", label: "30 jours", from: shiftDays(today, -29), to: today },
    { id: "6m", label: "6 mois", from: sixMonthsAgo(today), to: today },
    { id: "year", label: "Cette année", from: startOfYear(today), to: today },
  ];

  const isFiltered = Boolean(from || to);

  return (
    <div className="mb-4 rounded-lg border border-line bg-white p-3.5 sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        {/* Two separate, coherent DatePickers: start date & end date */}
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:max-w-xl">
          <DatePicker
            label="Date de début"
            placeholder="Toutes les dates"
            value={from}
            max={to || undefined}
            onChange={handleFromChange}
            className="min-w-0"
          />
          <DatePicker
            label="Date de fin"
            placeholder="Aujourd'hui"
            value={to}
            min={from || undefined}
            align="right"
            onChange={handleToChange}
            className="min-w-0"
          />
        </div>

        {/* Presets + reset */}
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <div className="flex min-w-0 max-w-full items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
            {presets.map((preset) => {
              const active = from === preset.from && to === preset.to;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyRange(preset.from, preset.to)}
                  className={cn(
                    "shrink-0 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.98]",
                    active
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-line bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={() => applyRange("", "")}
              title="Réinitialiser la période"
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white active:scale-[0.98]"
            >
              <RotateCcw className="size-3.5" />
              <span>Effacer</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
