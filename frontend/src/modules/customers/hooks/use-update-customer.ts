"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customerKeys } from "../queries/keys";
import type { CustomerUpdateInput } from "../schemas/customer.schema";

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      customerId,
      input,
    }: {
      customerId: number;
      input: CustomerUpdateInput;
    }) => customersApi.update(customerId, input),
    onSuccess: (c) => {
      qc.setQueryData(customerKeys.detail(c.id), c);
      void qc.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}