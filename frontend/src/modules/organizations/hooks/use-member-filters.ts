"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { MemberFilters } from "../api/members.api";

function parseId(v: string | null): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function parseStatus(v: string | null): MemberFilters["status"] {
  if (v === "active" || v === "suspended" || v === "removed") return v;
  return undefined;
}

export function useMemberFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const filters = useMemo<MemberFilters>(
    () => ({
      role_id: parseId(sp.get("role_id")),
      status: parseStatus(sp.get("status")),
      search: sp.get("search") ?? undefined,
    }),
    [sp],
  );

  const setFilters = useCallback(
    (patch: Partial<MemberFilters>) => {
      const next = new URLSearchParams(sp.toString());
      const merged = { ...filters, ...patch };

      const put = (key: string, value: string | number | undefined) => {
        if (value === undefined || value === null || value === "") next.delete(key);
        else next.set(key, String(value));
      };

      put("role_id", merged.role_id);
      put("status", merged.status);
      put("search", merged.search);

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router, sp],
  );

  const reset = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  return { filters, setFilters, reset };
}