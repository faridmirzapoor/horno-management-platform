"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customerKeys } from "../queries/keys";

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (customerId: number) => customersApi.remove(customerId),
    onSuccess: (_d, customerId) => {
      qc.removeQueries({ queryKey: customerKeys.detail(customerId) });
      void qc.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}