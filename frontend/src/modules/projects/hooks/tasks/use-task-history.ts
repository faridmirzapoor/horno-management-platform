"use client";

import { useQuery } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys } from "../../queries/keys";

export function useTaskHistory(taskId: number | null) {
  return useQuery({
    queryKey: taskKeys.history(taskId ?? 0),
    queryFn: () => tasksApi.listHistory(taskId!),
    enabled: !!taskId,
    staleTime: 15_000,
    retry: false,
  });
}