"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { contentsApi } from "../../api/contents.api";
import { contentKeys, projectKeys } from "../../queries/keys";
import type { ContentCreateParsed } from "../../schemas/content.schema";

export function useCreateContent(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ContentCreateParsed) => contentsApi.create(projectId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: contentKeys.lists(projectId) });
      void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}