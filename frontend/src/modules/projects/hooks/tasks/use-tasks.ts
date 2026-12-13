"use client";

import { useQuery } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys } from "../../queries/keys";
import type { KanbanFilters } from "../../types/filters";
import type { Task } from "../../types/task";

/**
 * projectId = undefined → کانبان سراسری (GET /tasks/)
 * projectId = number    → کانبان پروژه (GET /projects/{id}/tasks/)
 *
 * فیلتر «بدون مسئول» (unassigned) سمت کلاینت اعمال می‌شود، چون بک‌اند
 * پارامتر صریحی برای آن ندارد.
 */
export function useTasks(
  projectId: number | undefined,
  filters: KanbanFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: projectId
      ? taskKeys.projectList(projectId, filters)
      : taskKeys.globalList(filters),
    queryFn: () =>
      projectId
        ? tasksApi.listByProject(projectId, filters)
        : tasksApi.listGlobal(filters),
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
    retry: false,
    select: (tasks: Task[]) =>
      filters.unassigned
        ? tasks.filter((t) => t.assignee_id == null)
        : tasks,
  });
}