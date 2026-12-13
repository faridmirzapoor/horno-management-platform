"use client";

import { useQuery } from "@tanstack/react-query";
import { usageApi } from "../api/usage.api";

export const usageKeys = {
  all: (organizationId: string, productId: string) =>
    ["organization-usage", organizationId, productId] as const,
  wallet: (organizationId: string, productId: string) =>
    [...usageKeys.all(organizationId, productId), "wallet"] as const,
  ledger: (organizationId: string, productId: string, page: number) =>
    [...usageKeys.all(organizationId, productId), "ledger", page] as const,
  reservations: (organizationId: string, productId: string, page: number) =>
    [...usageKeys.all(organizationId, productId), "reservations", page] as const,
};

export function useProductWallet(
  organizationId: string | null,
  productId: string | null,
) {
  return useQuery({
    queryKey: usageKeys.wallet(organizationId ?? "", productId ?? ""),
    queryFn: () => usageApi.wallet(organizationId!, productId!),
    enabled: !!organizationId && !!productId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useProductLedger(
  organizationId: string | null,
  productId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: usageKeys.ledger(organizationId ?? "", productId ?? "", page),
    queryFn: () => usageApi.ledger(organizationId!, productId!, page),
    enabled: !!organizationId && !!productId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useProductReservations(
  organizationId: string | null,
  productId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: usageKeys.reservations(
      organizationId ?? "",
      productId ?? "",
      page,
    ),
    queryFn: () =>
      usageApi.reservations(organizationId!, productId!, page),
    enabled: !!organizationId && !!productId,
    staleTime: 30_000,
    retry: false,
  });
}
