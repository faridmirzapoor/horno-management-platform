"use client";

import { useQuery } from "@tanstack/react-query";
import { rolesApi } from "../api/roles.api";
import { roleKeys } from "./use-roles";

export function useRole(roleId: number | null) {
  return useQuery({
    queryKey: roleKeys.detail(roleId ?? 0),
    queryFn: () => rolesApi.detail(roleId!),
    enabled: !!roleId,
    staleTime: 60_000,
    retry: false,
  });
}