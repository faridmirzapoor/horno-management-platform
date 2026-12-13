"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  organizationsApi,
  type UpdateOrganizationInput,
} from "../api/organizations.api";
import { organizationKeys } from "../queries/keys";

export function useUpdateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateOrganizationInput) =>
      organizationsApi.updateCurrent(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: organizationKeys.current() });
      // auth/me هم برای بروزرسانی نام/لوگو در سایدبار
      void qc.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  });
}