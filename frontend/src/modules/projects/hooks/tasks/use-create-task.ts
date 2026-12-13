"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys, contentKeys, projectKeys } from "../../queries/keys";
import type { TaskCreateParsed } from "../../schemas/task.schema";

export function useCreateTask(projectId: number, contentId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskCreateParsed) =>
      tasksApi.createInContent(projectId, contentId, input),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: taskKeys.contentLists(projectId, contentId),
      });
      void qc.invalidateQueries({ queryKey: contentKeys.lists(projectId) });
      void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}