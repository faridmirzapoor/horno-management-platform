import type { PaginatedResponse } from "@/core/auth/types";

export interface AuditEntry {
  id: string;
  actor_id: string | null;
  action: string;
  target_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AuditFilters {
  action?: string;
  actor_id?: string;
  created_after?: string;
  created_before?: string;
  system_only?: boolean;
  target_id?: string;
  page?: number;
}

export type AuditPage = PaginatedResponse<AuditEntry>;
