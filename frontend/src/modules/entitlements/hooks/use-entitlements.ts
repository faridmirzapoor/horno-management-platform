"use client";

import { useQuery } from "@tanstack/react-query";
import { entitlementsApi } from "../api/entitlements.api";

export const entitlementKeys = {
  all: (organizationId: string) =>
    ["organization-entitlements", organizationId] as const,
  sections: (organizationId: string) =>
    [...entitlementKeys.all(organizationId), "sections"] as const,
  featureAccess: (organizationId: string, featureId: string) =>
    [...entitlementKeys.all(organizationId), "feature", featureId] as const,
  grants: (organizationId: string, page: number) =>
    [...entitlementKeys.all(organizationId), "grants", page] as const,
  grant: (organizationId: string, grantId: string) =>
    [...entitlementKeys.all(organizationId), "grant", grantId] as const,
  sync: (organizationId: string, page: number) =>
    [...entitlementKeys.all(organizationId), "sync", page] as const,
};

export function useOrganizationSections(organizationId: string | null) {
  return useQuery({
    queryKey: entitlementKeys.sections(organizationId ?? ""),
    queryFn: () => entitlementsApi.sections(organizationId!),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useFeatureAccess(
  organizationId: string | null,
  featureId: string | null,
) {
  return useQuery({
    queryKey: entitlementKeys.featureAccess(
      organizationId ?? "",
      featureId ?? "",
    ),
    queryFn: () => entitlementsApi.featureAccess(organizationId!, featureId!),
    enabled: !!organizationId && !!featureId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useCommercialGrants(
  organizationId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: entitlementKeys.grants(organizationId ?? "", page),
    queryFn: () => entitlementsApi.grants(organizationId!, page),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useCommercialGrant(
  organizationId: string | null,
  grantId: string | null,
) {
  return useQuery({
    queryKey: entitlementKeys.grant(organizationId ?? "", grantId ?? ""),
    queryFn: () => entitlementsApi.grant(organizationId!, grantId!),
    enabled: !!organizationId && !!grantId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useEntitlementSync(
  organizationId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: entitlementKeys.sync(organizationId ?? "", page),
    queryFn: () => entitlementsApi.sync(organizationId!, page),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}
