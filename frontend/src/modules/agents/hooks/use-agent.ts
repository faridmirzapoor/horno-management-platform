"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { agentsApi } from "../api/agents.api";
import { agentKeys } from "../queries/keys";
import type { AgentConsumeRequest } from "../types/agent";

export function useMyAgentStatus(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: agentKeys.me(),
    queryFn: () => agentsApi.myStatus(),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}

export function useMemberAgentStatus(
  membershipId: number | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: agentKeys.member(membershipId ?? 0),
    queryFn: () => agentsApi.memberStatus(membershipId!),
    enabled: (options?.enabled ?? true) && !!membershipId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useUpdateMemberBalance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      membershipId,
      balance,
    }: {
      membershipId: number;
      balance: number;
    }) => agentsApi.updateMemberBalance(membershipId, balance),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({
        queryKey: agentKeys.member(vars.membershipId),
      });
      // اگر کاربر جاری خودش بود
      void qc.invalidateQueries({ queryKey: agentKeys.me() });
    },
  });
}

export function useConsumeAgentCredit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AgentConsumeRequest) => agentsApi.consume(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: agentKeys.me() });
    },
  });
}