// src/modules/projects/hooks/projects/use-projects.ts
"use client";

import { useQuery } from "@tanstack/react-query";
import { projectsApi } from "../../api/projects.api";
import { projectKeys } from "../../queries/keys";
import type { ProjectFilters } from "../../types/filters";

export function useProjects(
  filters: ProjectFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: projectKeys.list(filters),
    queryFn: () => projectsApi.list(filters),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
    retry: false,
    select: (data) => data.results,
  });
}