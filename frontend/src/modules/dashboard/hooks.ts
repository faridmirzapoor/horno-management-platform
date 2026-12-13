"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { api } from "@/shared/api/client";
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