"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { TimeOffFilters } from "../api/capacity.api";

function parseNum(v: string | null): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function useTimeOffFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const filters = useMemo<TimeOffFilters>(
    () => ({
      date_from: sp.get("date_from") ?? undefined,
      date_to: sp.get("date_to") ?? undefined,
      leave_type: sp.get("leave_type") ?? undefined,
      membership_id: parseNum(sp.get("membership_id")),
      status: sp.get("status") ?? undefined,
    }),
    [sp],
  );

  const setFilters = useCallback(
    (patch: Partial<TimeOffFilters>) => {
      const next = new URLSearchParams(sp.toString());
      const merged = { ...filters, ...patch };
      const put = (k: string, v: string | number | undefined) => {
        if (v === undefined || v === null || v === "") next.delete(k);
        else next.set(k, String(v));
      };
      put("date_from", merged.date_from);
      put("date_to", merged.date_to);
      put("leave_type", merged.leave_type);
      put("membership_id", merged.membership_id);
      put("status", merged.status);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router, sp],
  );

  const reset = useCallback(() => router.replace(pathname, { scroll: false }), [
    pathname,
    router,
  ]);

  return { filters, setFilters, reset };
}