"use client";

import { useQuery } from "@tanstack/react-query";
import { capacityApi } from "../api/capacity.api";
import { capacityKeys } from "./use-capacity-overview";

export function useCapacityProfiles(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: capacityKeys.profiles(),
    queryFn: () => capacityApi.profiles(),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}