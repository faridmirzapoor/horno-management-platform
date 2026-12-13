"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rolesApi } from "../api/roles.api";
import { roleKeys } from "./use-roles";

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (roleId: number) => rolesApi.remove(roleId),
    onSuccess: (_d, roleId) => {
      qc.removeQueries({ queryKey: roleKeys.detail(roleId) });
      void qc.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
}