"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { api } from "@/shared/api/client";
import type { AddMemberPayload, OrgMember, OrgRole } from "./types";

export function useMembers() {
  const { orgId } = useAuth();
  return useQuery({
    queryKey: ["members", orgId],
    queryFn: () => api.get<{ results: OrgMember[] }>("/organizations/current/members/"),
    enabled: !!orgId,
    retry: false,
  });
}

export function useRoles(enabled = true) {
  const { orgId } = useAuth();
  return useQuery({
    queryKey: ["roles", orgId],
    queryFn: () => api.get<{ results: OrgRole[] }>("/organizations/current/roles/"),
    enabled: !!orgId && enabled,
    retry: false,
  });
}

export function useAddMember() {
  const qc = useQueryClient();
  const { orgId } = useAuth();
  return useMutation({
    mutationFn: (payload: AddMemberPayload) => api.post("/organizations/current/members/", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["members", orgId] });
      qc.invalidateQueries({ queryKey: ["dashboard", orgId] });
    },
  });
}