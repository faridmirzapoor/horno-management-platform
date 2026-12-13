"use client";

import { useQuery } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customerKeys } from "../queries/keys";

export function useCustomerProjects(
  customerId: number | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: customerKeys.projects(customerId ?? 0),
    queryFn: () => customersApi.listProjects(customerId!),
    enabled: (options?.enabled ?? true) && !!customerId,
    staleTime: 30_000,
    retry: false,
  });
}