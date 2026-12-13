"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PROJECT_PRIORITIES, PROJECT_STATUSES } from "../../types/project";
import type { ProjectFilters } from "../../types/filters";
import type { ProjectPriority, ProjectStatus } from "../../types/project";

function parseStatus(v: string | null): ProjectStatus | undefined {
  return v && (PROJECT_STATUSES as readonly string[]).includes(v)
    ? (v as ProjectStatus)
    : undefined;
}

function parsePriority(v: string | null): ProjectPriority | undefined {
  return v && (PROJECT_PRIORITIES as readonly string[]).includes(v)
    ? (v as ProjectPriority)
    : undefined;
}

function parseId(v: string | null): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function parseBool(v: string | null): boolean | undefined {
  if (v === "true") return true;
  if (v === "false") return false;
  return undefined;
}

/** فیلترهای پروژه از URL خوانده و در URL نوشته می‌شوند. */
export function useProjectFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const filters = useMemo<ProjectFilters>(
    () => ({
      status: parseStatus(sp.get("status")),
      priority: parsePriority(sp.get("priority")),
      manager_id: parseId(sp.get("manager_id")),
      customer_id: parseId(sp.get("customer_id")),
      overdue: parseBool(sp.get("overdue")),
      search: sp.get("search") ?? undefined,
    }),
    [sp],
  );

  const setFilters = useCallback(
    (patch: Partial<ProjectFilters>) => {
      const next = new URLSearchParams(sp.toString());
      const merged: ProjectFilters = { ...filters, ...patch };

      const put = (key: string, value: string | number | boolean | undefined) => {
        if (value === undefined || value === null || value === "") next.delete(key);
        else next.set(key, String(value));
      };

      put("status", merged.status);
      put("priority", merged.priority);
      put("manager_id", merged.manager_id);
      put("customer_id", merged.customer_id);
      put("overdue", merged.overdue);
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