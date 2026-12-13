"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "../../api/tasks.api";
import { taskKeys } from "../../queries/keys";

export function useTaskComments(taskId: number | null) {
  return useQuery({
    queryKey: taskKeys.comments(taskId ?? 0),
    queryFn: () => tasksApi.listComments(taskId!),
    enabled: !!taskId,
    staleTime: 15_000,
    retry: false,
  });
}

export function useAddTaskComment(taskId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { body: string; is_internal?: boolean }) =>
      tasksApi.addComment(taskId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: taskKeys.comments(taskId) });
      void qc.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
    },
  });
}