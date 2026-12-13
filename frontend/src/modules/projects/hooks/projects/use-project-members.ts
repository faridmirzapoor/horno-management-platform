"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../../api/projects.api";
import { projectKeys } from "../../queries/keys";
import type { ProjectMemberRole } from "../../types/project";

/** افزودن عضو. بعد از موفقیت، لیست اعضا و جزئیات پروژه invalidate می‌شوند. */
export function useAddProjectMember(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { membership_id: number; role?: ProjectMemberRole }) =>
      projectsApi.addMember(projectId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: projectKeys.members(projectId) });
      void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}

/** تغییر نقش عضو. */
export function useUpdateProjectMember(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      role,
    }: {
      memberId: number;
      role: ProjectMemberRole;
    }) => projectsApi.updateMember(projectId, memberId, { role }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: projectKeys.members(projectId) });
      void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}

/** حذف عضو. */
export function useRemoveProjectMember(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: number) => projectsApi.removeMember(projectId, memberId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: projectKeys.members(projectId) });
      void qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}