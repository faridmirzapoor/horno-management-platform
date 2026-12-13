import type { PaginatedResponse } from "@/core/auth/types";

export interface CatalogFeature {
  id: string;
  code: string;
  name: string;
  description: string;
  service_feature_id: string | null;
}

export interface CatalogProduct {
  id: string;
  code: string;
  name: string;
  features: CatalogFeature[];
}

export type CatalogProductPage = PaginatedResponse<CatalogProduct>;
export type CatalogFeaturePage = PaginatedResponse<CatalogFeature>;
