"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { contentsApi } from "../../api/contents.api";
import { contentKeys, projectKeys } from "../../queries/keys";
import type { ContentUpdateInput } from "../../schemas/content.schema";

export function useUpdateContent(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      contentId,
      input,
    }: {
      contentId: number;
      input: ContentUpdateInput;
    }) => contentsApi.update(projectId, contentId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: contentKeys.lists(projectId) });
      void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}