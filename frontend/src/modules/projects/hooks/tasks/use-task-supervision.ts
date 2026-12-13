"use client";

import { useQuery } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys } from "../../queries/keys";

export function useTaskSupervision(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...taskKeys.all, "supervision"] as const,
    queryFn: () => tasksApi.supervision(),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}