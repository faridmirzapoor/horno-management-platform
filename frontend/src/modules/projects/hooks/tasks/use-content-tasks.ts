"use client";

import { useQuery } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys } from "../../queries/keys";
import type { TaskFilters } from "../../types/filters";

export function useContentTasks(
  projectId: number,
  contentId: number,
  filters: TaskFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: taskKeys.contentList(projectId, contentId, filters),
    queryFn: () => tasksApi.listByContent(projectId, contentId, filters),
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
    retry: false,
  });
}