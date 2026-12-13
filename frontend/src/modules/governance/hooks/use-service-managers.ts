"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { serviceManagersApi } from "../api/service-managers.api";

export const serviceManagerKeys = {
  all: (organizationId: string | null) =>
    ["service-manager-assignments", organizationId ?? "platform"] as const,
  list: (organizationId: string | null, productId: string, page: number) =>
    [...serviceManagerKeys.all(organizationId), productId, page] as const,
};

export function useServiceManagers(
  organizationId: string | null,
  productId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: serviceManagerKeys.list(
      organizationId,
      productId ?? "",
      page,
    ),
    queryFn: () =>
      serviceManagersApi.list(organizationId, productId!, page),
    enabled: !!productId,
    retry: false,
  });
}

export function useSetServiceManager() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      productId,
      userId,
      enabled,
    }: {
      organizationId: string | null;
      productId: string;
      userId: string;
      enabled: boolean;
    }) =>
      serviceManagersApi.set(
        organizationId,
        productId,
        userId,
        enabled,
      ),
    onSuccess: (_result, variables) =>
      queryClient.invalidateQueries({
        queryKey: serviceManagerKeys.list(
          variables.organizationId,
          variables.productId,
          1,
        ).slice(0, 3),
      }),
  });
}
