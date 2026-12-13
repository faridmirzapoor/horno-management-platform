"use client";

import { useQuery } from "@tanstack/react-query";
import { organizationsApi } from "../api/organizations.api";
import { organizationKeys } from "../queries/keys";

export function useCurrentOrganization(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: organizationKeys.current(),
    queryFn: () => organizationsApi.current(),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}