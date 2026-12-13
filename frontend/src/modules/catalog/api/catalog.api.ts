import { api } from "@/shared/api/client";
import { catalogEndpoints } from "./endpoints";
import type {
  CatalogFeature,
  CatalogFeaturePage,
  CatalogProduct,
  CatalogProductPage,
} from "../types/catalog";

export const catalogApi = {
  products: (page = 1) =>
    api.get<CatalogProductPage>(catalogEndpoints.products(), {
      params: { page },
    }),

  product: (productId: string) =>
    api.get<CatalogProduct>(catalogEndpoints.product(productId)),

  features: (productId: string, page = 1) =>
    api.get<CatalogFeaturePage>(catalogEndpoints.features(productId), {
      params: { page },
    }),

  feature: (productId: string, featureId: string) =>
    api.get<CatalogFeature>(
      catalogEndpoints.feature(productId, featureId),
    ),
};
