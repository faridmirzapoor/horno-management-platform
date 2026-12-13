"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys, contentKeys } from "../../queries/keys";

export function useAssignTask(projectId?: number, contentId?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      assigneeId,
      note,
    }: {
      taskId: number;
      assigneeId: number | null;
      note?: string;
    }) => tasksApi.assign(taskId, assigneeId, note),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: taskKeys.detail(vars.taskId) });
      void qc.invalidateQueries({ queryKey: taskKeys.globalLists() });
      if (projectId) {
        void qc.invalidateQueries({ queryKey: taskKeys.projectLists(projectId) });
      }
      if (projectId && contentId) {
        void qc.invalidateQueries({
          queryKey: taskKeys.contentLists(projectId, contentId),
        });
        void qc.invalidateQueries({ queryKey: contentKeys.lists(projectId) });
      }
    },
  });
}