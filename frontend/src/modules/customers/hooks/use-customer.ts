"use client";

import { useQuery } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customerKeys } from "../queries/keys";

export function useCustomer(customerId: number | null) {
  return useQuery({
    queryKey: customerKeys.detail(customerId ?? 0),
    queryFn: () => customersApi.detail(customerId!),
    enabled: !!customerId,
    staleTime: 30_000,
    retry: false,
  });
}