"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import type { WorkLogSummary } from "../types/worklog-summary";

interface Params {
  date_from?: string;
  date_to?: string;
  mine?: boolean;
}

export const worklogSummaryKeys = {
  all: ["worklogs", "summary"] as const,
  one: (params?: Params) =>
    [...worklogSummaryKeys.all, params ?? {}] as const,
};

export function useWorklogsSummary(
  params?: Params,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: worklogSummaryKeys.one(params),
    queryFn: () =>
      api.get<WorkLogSummary>("/worklogs/summary", {
        params: params as Record<string, string | number | boolean | undefined>,
      }),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}