"use client";

import { useQuery } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys } from "../../queries/keys";

/** جزئیات تسک — برای صفحه/مودال جزئیات. */
export function useTaskDetail(taskId: number | null) {
  return useQuery({
    queryKey: taskKeys.detail(taskId ?? 0),
    queryFn: () => tasksApi.detail(taskId!),
    enabled: !!taskId,
    staleTime: 15_000,
    retry: false,
  });
}