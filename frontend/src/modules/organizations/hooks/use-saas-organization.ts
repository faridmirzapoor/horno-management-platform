"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saasOrganizationsApi, type CreateOrganizationInput } from "../api/saas-organizations.api";

export const saasOrganizationKeys = {
  all: ["saas-organizations"] as const,
  lists: () => [...saasOrganizationKeys.all, "list"] as const,
  list: (page: number) => [...saasOrganizationKeys.lists(), page] as const,
  details: () => [...saasOrganizationKeys.all, "detail"] as const,
  detail: (id: string) => [...saasOrganizationKeys.details(), id] as const,
};

export function useSaasOrganization(organizationId: string | null) {
  return useQuery({
    queryKey: saasOrganizationKeys.detail(organizationId ?? ""),
    queryFn: () => saasOrganizationsApi.detail(organizationId!),
    enabled: !!organizationId,
    staleTime: 60_000,
    retry: false,
  });
}

export function useCreateSaasOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateOrganizationInput) =>
      saasOrganizationsApi.create(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      await queryClient.invalidateQueries({
        queryKey: saasOrganizationKeys.all,
      });
    },
  });
}
