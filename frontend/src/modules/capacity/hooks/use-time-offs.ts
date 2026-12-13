"use client";

import { useQuery } from "@tanstack/react-query";
import { capacityApi, type TimeOffFilters } from "../api/capacity.api";
import { capacityKeys } from "./use-capacity-overview";

export function useTimeOffs(
  filters: TimeOffFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: capacityKeys.timeOffs(filters as Record<string, unknown>),
    queryFn: () => capacityApi.timeOffs(filters),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
    retry: false,
  });
}