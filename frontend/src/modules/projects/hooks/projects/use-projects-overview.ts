"use client";

import { useQuery } from "@tanstack/react-query";
import { projectsApi } from "../../api/projects.api";
import { projectKeys } from "../../queries/keys";

export function useProjectsOverview(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: projectKeys.overview(),
    queryFn: () => projectsApi.overview(),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}