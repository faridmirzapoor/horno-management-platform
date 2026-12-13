"use client";

import { useQuery } from "@tanstack/react-query";
import { rolesApi } from "../api/roles.api";

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
  details: () => [...roleKeys.all, "detail"] as const,
  detail: (id: number) => [...roleKeys.details(), id] as const,
  permissions: () => [...roleKeys.all, "permissions"] as const,
};

export function useRoles(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: roleKeys.lists(),
    queryFn: () => rolesApi.list(),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}