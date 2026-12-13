"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys, contentKeys, projectKeys } from "../../queries/keys";
import type { TaskStatus } from "../../types/task";

/**
 * transition برای هر دو حالت (سراسری و پروژه).
 * - اگر projectId/contentId داده شود، کش کانتنت هم invalidate می‌شود.
 * - در هر حالت، لیست‌های سراسری و پروژه invalidate می‌شوند تا کانبان تازه شود.
 */
export function useTransitionTask(
  projectId?: number,
  contentId?: number,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      status,
      note,
    }: {
      taskId: number;
      status: TaskStatus;
      note?: string;
    }) => tasksApi.transition(taskId, status, note),
    onSuccess: () => {
      // لیست‌های سراسری
      void qc.invalidateQueries({ queryKey: taskKeys.globalLists() });
      // لیست‌های پروژه (اگر معلوم باشد)
      if (projectId) {
        void qc.invalidateQueries({ queryKey: taskKeys.projectLists(projectId) });
        void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      }
      // کش کانتنت
      if (projectId && contentId) {
        void qc.invalidateQueries({
          queryKey: taskKeys.contentLists(projectId, contentId),
        });
        void qc.invalidateQueries({ queryKey: contentKeys.lists(projectId) });
      }
    },
  });
}