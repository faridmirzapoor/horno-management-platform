"use client";

import { useQuery } from "@tanstack/react-query";
import { rolesApi } from "../api/roles.api";
import { roleKeys } from "./use-roles";

export function usePermissions() {
  return useQuery({
    queryKey: roleKeys.permissions(),
    queryFn: () => rolesApi.listPermissions(),
    staleTime: 5 * 60_000,
    retry: false,
  });
}