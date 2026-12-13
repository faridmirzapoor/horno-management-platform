"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TASK_PRIORITIES, TASK_STATUSES } from "../types/task";
import type { KanbanFilters } from "../types/filters";
import type { TaskPriority, TaskStatus } from "../types/task";

function parseEnum<T extends string>(
  v: string | null,
  values: readonly T[],
): T | undefined {
  return v && (values as readonly string[]).includes(v) ? (v as T) : undefined;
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

export function useKanbanFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  // فیلترها از URL
  const filters = useMemo<KanbanFilters>(
    () => ({
      project_id: parseId(sp.get("project_id")),
      status: parseEnum(sp.get("status"), TASK_STATUSES) as
        | TaskStatus
        | undefined,
      priority: parseEnum(sp.get("priority"), TASK_PRIORITIES) as
        | TaskPriority
        | undefined,
      assignee_id: parseId(sp.get("assignee_id")),
      content_id: parseId(sp.get("content_id")),
      mine: parseBool(sp.get("mine")),
      overdue: parseBool(sp.get("overdue")),
      unassigned: parseBool(sp.get("unassigned")),
      search: sp.get("search") ?? undefined,
      top_level_only: parseBool(sp.get("top_level_only")),
    }),
    [sp],
  );

  // state محلی برای input جستجو (برای تایپ روان)
  const [searchInput, setSearchInput] = useState(filters.search ?? "");
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  // اگر filters.search از بیرون عوض شد (مثلاً پاک‌کردن فیلترها)، input را همگام کن
  useEffect(() => {
    setSearchInput(filters.search ?? "");
  }, [filters.search]);

  // پاک‌کردن timeout در unmount
  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, []);

  const setFilters = useCallback(
    (patch: Partial<KanbanFilters>) => {
      // اگر فقط search عوض شد → debounce
      if ("search" in patch && Object.keys(patch).length === 1) {
        const nextValue = patch.search ?? "";
        setSearchInput(nextValue);

        if (searchTimeout.current) clearTimeout(searchTimeout.current);
        searchTimeout.current = setTimeout(() => {
          const next = new URLSearchParams(sp.toString());
          if (nextValue) next.set("search", nextValue);
          else next.delete("search");
          const qs = next.toString();
          router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        }, 350);
        return;
      }

      // بقیهٔ فیلترها → فوری
      const next = new URLSearchParams(sp.toString());
      const merged: KanbanFilters = { ...filters, ...patch };

      const put = (
        key: string,
        value: string | number | boolean | undefined,
      ) => {
        if (value === undefined || value === null || value === "")
          next.delete(key);
        else next.set(key, String(value));
      };

      put("project_id", merged.project_id);
      put("status", merged.status);
      put("priority", merged.priority);
      put("assignee_id", merged.assignee_id);
      put("content_id", merged.content_id);
      put("mine", merged.mine);
      put("overdue", merged.overdue);
      put("unassigned", merged.unassigned);
      put("search", merged.search);
      put("top_level_only", merged.top_level_only);

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router, sp],
  );

  const reset = useCallback(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const hasActiveFilters = useMemo(
    () =>
      !!(
        filters.project_id ||
        filters.status ||
        filters.priority ||
        filters.assignee_id ||
        filters.content_id ||
        filters.mine ||
        filters.overdue ||
        filters.unassigned ||
        filters.search ||
        filters.top_level_only
      ),
    [filters],
  );

  return {
    filters,
    setFilters,
    reset,
    hasActiveFilters,
    searchInput,
  };
}