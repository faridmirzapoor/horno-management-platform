"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rolesApi } from "../api/roles.api";
import { roleKeys } from "./use-roles";
import type { RoleUpdateInput } from "../schemas/role.schema";

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      roleId,
      input,
    }: {
      roleId: number;
      input: RoleUpdateInput;
    }) => rolesApi.update(roleId, input),
    onSuccess: (role) => {
      qc.setQueryData(roleKeys.detail(role.id), role);
      void qc.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
}