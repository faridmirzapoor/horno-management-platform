"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { contentsApi } from "../../api/contents.api";
import { contentKeys, projectKeys } from "../../queries/keys";

export function useDeleteContent(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (contentId: number) => contentsApi.remove(projectId, contentId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: contentKeys.lists(projectId) });
      void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}