"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customerKeys } from "../queries/keys";
import type { CustomerPortalParsed } from "../schemas/customer.schema";

export function useEnableCustomerPortal(customerId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CustomerPortalParsed) =>
      customersApi.enablePortal(customerId, input),
    onSuccess: (res) => {
      qc.setQueryData(customerKeys.detail(customerId), res.customer);
      void qc.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}

export function useDisableCustomerPortal(customerId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => customersApi.disablePortal(customerId),
    onSuccess: (c) => {
      qc.setQueryData(customerKeys.detail(customerId), c);
      void qc.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}