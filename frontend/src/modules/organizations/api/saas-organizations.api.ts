import { api } from "@/shared/api/client";
import type { PaginatedResponse } from "@/core/auth/types";
import { endpoints } from "./endpoints";
import type { SaaSOrganization } from "../types/saas";

export interface CreateOrganizationInput {
  name: string;
  idempotency_key: string;
}

export interface TransferOrganizationOwnershipInput {
  membership_id: string;
  current_password: string;
}

export const saasOrganizationsApi = {
  list: (page = 1) =>
    api.get<PaginatedResponse<SaaSOrganization>>(
      endpoints.saasOrganizations.list(),
      { params: { page } },
    ),

  create: (input: CreateOrganizationInput) =>
    api.post<SaaSOrganization>(
      endpoints.saasOrganizations.create(),
      input,
    ),

  detail: (organizationId: string) =>
    api.get<SaaSOrganization>(
      endpoints.saasOrganizations.detail(organizationId),
    ),

  transferOwnership: (
    organizationId: string,
    input: TransferOrganizationOwnershipInput,
  ) =>
    api.post<void>(
      endpoints.saasOrganizations.transferOwnership(organizationId),
      input,
    ),

  transferPlatformOwnership: (input: {
    user_id: string;
    current_password: string;
  }) => api.post<void>(endpoints.platformOwnershipTransfer(), input),
};
