import { api } from "@/shared/api/client";
import type { PaginatedResponse } from "@/core/auth/types";

export interface ServiceManagerAssignment {
  product_id: string;
  user_id: string;
}

function managersEndpoint(organizationId: string | null, productId: string) {
  return organizationId
    ? `/organizations/${organizationId}/products/${productId}/managers/`
    : `/platform/products/${productId}/managers/`;
}

export const serviceManagersApi = {
  list: (organizationId: string | null, productId: string, page = 1) =>
    api.get<PaginatedResponse<ServiceManagerAssignment>>(
      managersEndpoint(organizationId, productId),
      { params: { page } },
    ),

  set: (
    organizationId: string | null,
    productId: string,
    userId: string,
    enabled: boolean,
  ) =>
    api.put<void>(managersEndpoint(organizationId, productId), {
      user_id: userId,
      enabled,
    }),
};
