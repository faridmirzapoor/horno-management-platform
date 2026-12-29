"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { api } from "@/shared/api/client";
import type { PaginatedResponse } from "@/core/auth/types";
import { saasMembersApi } from "@/modules/organizations/api/saas-members.api";
import { saasMemberKeys } from "@/modules/organizations/hooks/use-saas-members";
import type { ProjectOverview, TaskSupervision } from "./types";

export function useTaskSupervision() {
  const { orgId } = useAuth();
  return useQuery({
    queryKey: ["dashboard", orgId, "task-supervision"],
    queryFn: () => api.get<TaskSupervision>("/tasks/supervision/"),
    enabled: !!orgId,
    staleTime: 60_000,
    retry: false,
  });
}

export function useProjectOverview() {
  const { orgId } = useAuth();
  return useQuery({
    queryKey: ["dashboard", orgId, "project-overview"],
    queryFn: () => api.get<ProjectOverview>("/projects/overview/"),
    enabled: !!orgId,
    staleTime: 60_000,
    retry: false,
  });
}

async function fetchAllDashboardPages<T>(
  fetchPage: (page: number) => Promise<PaginatedResponse<T>>,
) {
  const items: T[] = [];
  let page = 1;
  let count = 0;

  while (true) {
    const response = await fetchPage(page);
    items.push(...response.results);
    count = response.count;

    if (!response.next || response.results.length === 0) break;
    page += 1;
    if (page > 100) {
      throw new Error("دریافت همهٔ صفحات اطلاعات ممکن نشد.");
    }
  }

  return { items, count };
}

export function useDashboardMemberships(
  orgId: string | null,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...saasMemberKeys.all(orgId ?? ""),
      "memberships",
      "dashboard",
    ] as const,
    queryFn: () =>
      fetchAllDashboardPages((page) =>
        saasMembersApi.memberships(orgId!, page),
      ),
    enabled: !!orgId && enabled,
    staleTime: 60_000,
    retry: false,
  });
}

export function useDashboardInvitations(
  orgId: string | null,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...saasMemberKeys.all(orgId ?? ""),
      "invitations",
      "dashboard",
    ] as const,
    queryFn: () =>
      fetchAllDashboardPages((page) =>
        saasMembersApi.invitations(orgId!, page),
      ),
    enabled: !!orgId && enabled,
    staleTime: 60_000,
    retry: false,
  });
}
