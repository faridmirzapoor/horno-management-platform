"use client";

import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "../api/catalog.api";

export const catalogKeys = {
  all: ["catalog"] as const,
  products: () => [...catalogKeys.all, "products"] as const,
  productsPage: (page: number) => [...catalogKeys.products(), page] as const,
  product: (id: string) => [...catalogKeys.all, "product", id] as const,
  features: (productId: string, page: number) =>
    [...catalogKeys.all, "features", productId, page] as const,
  feature: (productId: string, featureId: string) =>
    [...catalogKeys.all, "feature", productId, featureId] as const,
};

export function useCatalogProducts(
  page: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: catalogKeys.productsPage(page),
    queryFn: () => catalogApi.products(page),
    enabled: options?.enabled ?? true,
    staleTime: 60_000,
    retry: false,
  });
}

export function useCatalogProduct(productId: string | null) {
  return useQuery({
    queryKey: catalogKeys.product(productId ?? ""),
    queryFn: () => catalogApi.product(productId!),
    enabled: !!productId,
    staleTime: 60_000,
    retry: false,
  });
}

export function useCatalogFeatures(productId: string | null, page: number) {
  return useQuery({
    queryKey: catalogKeys.features(productId ?? "", page),
    queryFn: () => catalogApi.features(productId!, page),
    enabled: !!productId,
    staleTime: 60_000,
    retry: false,
  });
}

export function useCatalogFeature(
  productId: string | null,
  featureId: string | null,
) {
  return useQuery({
    queryKey: catalogKeys.feature(productId ?? "", featureId ?? ""),
    queryFn: () => catalogApi.feature(productId!, featureId!),
    enabled: !!productId && !!featureId,
    staleTime: 60_000,
    retry: false,
  });
}
