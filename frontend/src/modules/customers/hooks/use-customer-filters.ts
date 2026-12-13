"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CustomerFilters } from "../api/customers.api";

function parseBool(v: string | null): boolean | undefined {
  if (v === "true") return true;
  if (v === "false") return false;
  return undefined;
}

export function useCustomerFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const filters = useMemo<CustomerFilters>(
    () => ({
      is_active: parseBool(sp.get("is_active")),
      search: sp.get("search") ?? undefined,
    }),
    [sp],
  );

  const setFilters = useCallback(
    (patch: Partial<CustomerFilters>) => {
      const next = new URLSearchParams(sp.toString());
      const merged = { ...filters, ...patch };

      const put = (key: string, value: string | boolean | undefined) => {
        if (value === undefined || value === null || value === "") next.delete(key);
        else next.set(key, String(value));
      };

      put("is_active", merged.is_active);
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