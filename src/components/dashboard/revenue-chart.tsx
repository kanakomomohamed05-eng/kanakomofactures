"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatFCFA, formatFCFACompact } from "@/lib/format";
import type { MonthlyPoint } from "@/lib/invoice/stats";

export function RevenueChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={6} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#F0F1F4" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#6B7280" }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={58}
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            tickFormatter={(v: number) => formatFCFACompact(v).replace("\u00A0FCFA", "")}
          />
          <Tooltip
            cursor={{ fill: "#F7F8FA" }}
            contentStyle={{
              borderRadius: 8,
              border: "1px solid #E5E5E5",
              boxShadow: "none",
              fontSize: 12,
            }}
            formatter={(value, name) => [formatFCFA(Number(value)), name === "billed" ? "Facturé" : "Encaissé"]}
          />
          <Bar dataKey="billed" fill="#E5E7EB" radius={[5, 5, 0, 0]} maxBarSize={26} />
          <Bar dataKey="collected" fill="#18181B" radius={[5, 5, 0, 0]} maxBarSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
