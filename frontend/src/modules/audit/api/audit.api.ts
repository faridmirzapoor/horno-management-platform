import { api } from "@/shared/api/client";
import { auditEndpoints } from "./endpoints";
import type { AuditEntry, AuditFilters, AuditPage } from "../types/audit";

export const auditApi = {
  list: (organizationId: string, filters: AuditFilters = {}) =>
    api.get<AuditPage>(auditEndpoints.list(organizationId), {
      params: filters as unknown as Record<string, string | number | boolean | null | undefined>,
    }),

  detail: (organizationId: string, entryId: string) =>
    api.get<AuditEntry>(auditEndpoints.detail(organizationId, entryId)),
};
