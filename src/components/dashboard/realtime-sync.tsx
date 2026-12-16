"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

/**
 * Keeps the dashboard synchronized in real time when invoices, payments,
 * or clients change in Supabase (or when returning to the tab).
 */
export function DashboardRealtimeSync({ organizationId }: { organizationId: string }) {
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured() || !organizationId) return;

    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | null = null;

    const scheduleRefresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        router.refresh();
      }, 250);
    };

    const channel = supabase
      .channel(`dashboard-live-${organizationId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "invoices", filter: `organization_id=eq.${organizationId}` },
        scheduleRefresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "clients", filter: `organization_id=eq.${organizationId}` },
        scheduleRefresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "payments" },
        scheduleRefresh,
      )
      .subscribe();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        scheduleRefresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      void supabase.removeChannel(channel);
    };
  }, [organizationId, router]);

  return null;
}
