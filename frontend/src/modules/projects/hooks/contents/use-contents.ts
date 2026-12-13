// src/modules/projects/hooks/contents/use-contents.ts
"use client";

import { useQuery } from "@tanstack/react-query";
import { contentsApi } from "../../api/contents.api";
import { contentKeys } from "../../queries/keys";
import type { ContentFilters } from "../../types/filters";

export function useContents(
  projectId: number,
  filters: ContentFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: contentKeys.list(projectId, filters),
    queryFn: () => contentsApi.list(projectId, filters),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
    retry: false,
  });
}