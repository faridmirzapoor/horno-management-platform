"use client";

import { useQuery } from "@tanstack/react-query";
import { customersApi, type CustomerFilters } from "../api/customers.api";
import { customerKeys } from "../queries/keys";

export function useCustomers(
  filters: CustomerFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: customerKeys.list(filters),
    queryFn: () => customersApi.list(filters),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
    retry: false,
  });
}