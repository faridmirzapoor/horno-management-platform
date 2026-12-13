"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saasMembersApi } from "../api/saas-members.api";
import type {
  CreateInvitationInput,
  MembershipAccessInput,
  MembershipUpdateInput,
} from "../api/saas-members.api";

export const saasMemberKeys = {
  all: (organizationId: string) => ["saas-members", organizationId] as const,
  memberships: (organizationId: string, page: number) =>
    [...saasMemberKeys.all(organizationId), "memberships", page] as const,
  accessOptions: (organizationId: string) =>
    [...saasMemberKeys.all(organizationId), "access-options"] as const,
  access: (organizationId: string, membershipId: string) =>
    [...saasMemberKeys.all(organizationId), "access", membershipId] as const,
  invitations: (organizationId: string, page: number) =>
    [...saasMemberKeys.all(organizationId), "invitations", page] as const,
};

export function useSaasMemberships(
  organizationId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: saasMemberKeys.memberships(organizationId ?? "", page),
    queryFn: () => saasMembersApi.memberships(organizationId!, page),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useSaasAccessOptions(organizationId: string | null) {
  return useQuery({
    queryKey: saasMemberKeys.accessOptions(organizationId ?? ""),
    queryFn: () => saasMembersApi.accessOptions(organizationId!),
    enabled: !!organizationId,
    staleTime: 60_000,
    retry: false,
  });
}

export function useSaasMembershipAccess(
  organizationId: string | null,
  membershipId: string | null,
) {
  return useQuery({
    queryKey: saasMemberKeys.access(
      organizationId ?? "",
      membershipId ?? "",
    ),
    queryFn: () =>
      saasMembersApi.membershipAccess(organizationId!, membershipId!),
    enabled: !!organizationId && !!membershipId,
    staleTime: 0,
    retry: false,
  });
}

export function useUpdateSaasMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      membershipId,
      input,
    }: {
      organizationId: string;
      membershipId: string;
      input: MembershipUpdateInput;
    }) =>
      saasMembersApi.updateMembership(organizationId, membershipId, input),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({
        queryKey: saasMemberKeys.all(variables.organizationId),
      }),
  });
}

export function useUpdateSaasMembershipAccess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      membershipId,
      input,
    }: {
      organizationId: string;
      membershipId: string;
      input: MembershipAccessInput;
    }) =>
      saasMembersApi.updateMembershipAccess(
        organizationId,
        membershipId,
        input,
      ),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({
        queryKey: saasMemberKeys.all(variables.organizationId),
      }),
  });
}

export function useSaasInvitations(
  organizationId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: saasMemberKeys.invitations(organizationId ?? "", page),
    queryFn: () => saasMembersApi.invitations(organizationId!, page),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useCreateSaasInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      input,
    }: {
      organizationId: string;
      input: CreateInvitationInput;
    }) => saasMembersApi.createInvitation(organizationId, input),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({
        queryKey: [...saasMemberKeys.all(variables.organizationId), "invitations"],
      }),
  });
}

export function useRevokeSaasInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      invitationId,
    }: {
      organizationId: string;
      invitationId: string;
    }) => saasMembersApi.revokeInvitation(organizationId, invitationId),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({
        queryKey: [...saasMemberKeys.all(variables.organizationId), "invitations"],
      }),
  });
}
