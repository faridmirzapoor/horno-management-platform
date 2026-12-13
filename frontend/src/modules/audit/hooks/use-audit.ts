"use client";

import { useQuery } from "@tanstack/react-query";
import { auditApi } from "../api/audit.api";
import type { AuditFilters } from "../types/audit";

export const auditKeys = {
  all: (organizationId: string) => ["organization-audit", organizationId] as const,
  list: (organizationId: string, filters: AuditFilters) =>
    [...auditKeys.all(organizationId), "list", filters] as const,
  detail: (organizationId: string, entryId: string) =>
    [...auditKeys.all(organizationId), "detail", entryId] as const,
};

export function useAuditEntries(
  organizationId: string | null,
  filters: AuditFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: auditKeys.list(organizationId ?? "", filters),
    queryFn: () => auditApi.list(organizationId!, filters),
    enabled: !!organizationId && enabled,
    retry: false,
  });
}

export function useAuditEntry(
  organizationId: string | null,
  entryId: string | null,
) {
  return useQuery({
    queryKey: auditKeys.detail(organizationId ?? "", entryId ?? ""),
    queryFn: () => auditApi.detail(organizationId!, entryId!),
    enabled: !!organizationId && !!entryId,
    retry: false,
  });
}
