import { api } from "@/shared/api/client";
import type { PaginatedResponse } from "@/core/auth/types";
import { entitlementEndpoints } from "./endpoints";
import type {
  CommercialGrant,
  CommercialGrantDetail,
  EntitlementSync,
  FeatureAccess,
  OrganizationSection,
} from "../types/entitlements";

export const entitlementsApi = {
  sections: (organizationId: string) =>
    api.get<OrganizationSection[]>(
      entitlementEndpoints.sections(organizationId),
    ),

  featureAccess: (organizationId: string, featureId: string) =>
    api.get<FeatureAccess>(
      entitlementEndpoints.featureAccess(organizationId, featureId),
    ),

  grants: (organizationId: string, page = 1) =>
    api.get<PaginatedResponse<CommercialGrant>>(
      entitlementEndpoints.grants(organizationId),
      { params: { page } },
    ),

  grant: (organizationId: string, grantId: string) =>
    api.get<CommercialGrantDetail>(
      entitlementEndpoints.grant(organizationId, grantId),
    ),

  sync: (organizationId: string, page = 1) =>
    api.get<PaginatedResponse<EntitlementSync>>(
      entitlementEndpoints.sync(organizationId),
      { params: { page } },
    ),
};
