"use client";

import { useQuery } from "@tanstack/react-query";
import { membersApi, type MemberFilters } from "../api/members.api";
import { memberKeys } from "../queries/keys";

export function useMembers(
  filters: MemberFilters = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: memberKeys.list(filters),
    queryFn: () => membersApi.list(filters),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
    retry: false,
    select: (data) => data.results,
  });
}