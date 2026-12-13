"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rolesApi } from "../api/roles.api";
import { roleKeys } from "./use-roles";
import type { RoleCreateParsed } from "../schemas/role.schema";

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RoleCreateParsed) => rolesApi.create(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: roleKeys.lists() });
    },
  });
}