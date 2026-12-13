"use client";

import { useQuery } from "@tanstack/react-query";
import { projectsApi } from "../../api/projects.api";
import { projectKeys } from "../../queries/keys";

/** جزئیات پروژه — گارد صفحه با همین کوئری کار می‌کند (403/404). */
export function useProject(projectId: number | null) {
  return useQuery({
    queryKey: projectKeys.detail(projectId ?? 0),
    queryFn: () => projectsApi.detail(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
    retry: false,
  });
}

/** اعضای پروژه — برای فرم تسک و کانبان swimlane. */
export function useProjectMembers(projectId: number | null) {
  return useQuery({
    queryKey: projectKeys.members(projectId ?? 0),
    queryFn: () => projectsApi.members(projectId!),
    enabled: !!projectId,
    staleTime: 60_000,
    retry: false,
  });
}