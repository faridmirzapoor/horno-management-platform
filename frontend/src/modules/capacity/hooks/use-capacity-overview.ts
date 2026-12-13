"use client";

import { useQuery } from "@tanstack/react-query";
import { capacityApi, type CapacityOverviewParams } from "../api/capacity.api";

export const capacityKeys = {
  all: ["capacity"] as const,
  overview: (params?: CapacityOverviewParams) =>
    [...capacityKeys.all, "overview", params ?? {}] as const,
  profiles: () => [...capacityKeys.all, "profiles"] as const,
  timeOffs: (filters: Record<string, unknown>) =>
    [...capacityKeys.all, "time-offs", filters] as const,
};

export function useCapacityOverview(
  params?: CapacityOverviewParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: capacityKeys.overview(params),
    queryFn: () => capacityApi.overview(params),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}