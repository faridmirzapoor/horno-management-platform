export const entitlementEndpoints = {
  sections: (organizationId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/sections/`,
  featureAccess: (organizationId: string, featureId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/feature-access/${encodeURIComponent(featureId)}/`,
  grants: (organizationId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/grants/`,
  grant: (organizationId: string, grantId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/grants/${encodeURIComponent(grantId)}/`,
  sync: (organizationId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/entitlement-sync/`,
} as const;
