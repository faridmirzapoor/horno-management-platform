import type { PaginatedResponse } from "@/core/auth/types";

export interface OrganizationSectionFeature {
  id: string;
  code: string;
  name: string;
  description: string;
  service_feature_id: string | null;
  licensed: boolean;
}

export interface OrganizationSection {
  product_id: string;
  code: string;
  name: string;
  licensed: boolean;
  product_authorization_required: boolean;
  features: OrganizationSectionFeature[];
}

export interface FeatureAccess {
  feature_id: string;
  service_feature_id: string | null;
  licensed: boolean;
  reason: "unlicensed" | "scheduled" | "active" | "expired" | "revoked";
  product_authorization_required: boolean;
}

export interface CommercialGrant {
  id: string;
  feature_id: string;
  licensed_user_limit: number;
  starts_at: string;
  ends_at: string;
  revoked_at: string | null;
}

export interface CommercialGrantDetail extends CommercialGrant {
  status: "active" | "scheduled" | "expired" | "revoked";
}

export interface EntitlementSync {
  id: string;
  product_id: string;
  revision: number;
  applied_revision: number;
  status: "blocked_mapping" | "pending" | "acknowledged";
  acknowledged_at: string | null;
  updated_at: string;
}

export type CommercialGrantPage = PaginatedResponse<CommercialGrant>;
export type EntitlementSyncPage = PaginatedResponse<EntitlementSync>;
