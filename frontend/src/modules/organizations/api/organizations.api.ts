import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type {
  Organization,
  OrganizationContextResponse,
} from "../types/organization";

export interface UpdateOrganizationInput {
  name?: string;
  phone?: string;
  description?: string;
  logo?: File;
}

export const organizationsApi = {
  current: async (): Promise<OrganizationContextResponse> => {
    return api.get<OrganizationContextResponse>(endpoints.organizations.current());
  },

  updateCurrent: async (
    input: UpdateOrganizationInput,
  ): Promise<Organization> => {
    // اگر لوگو داریم، FormData می‌فرستیم
    if (input.logo) {
      const formData = new FormData();
      if (input.name) formData.append("name", input.name);
      if (input.phone !== undefined) formData.append("phone", input.phone);
      if (input.description !== undefined)
        formData.append("description", input.description);
      formData.append("logo", input.logo);

      return api.patch<Organization>(
        endpoints.organizations.updateCurrent(),
        formData,
      );
    }

    // بدون لوگو: JSON
    return api.patch<Organization>(endpoints.organizations.updateCurrent(), {
      name: input.name,
      phone: input.phone,
      description: input.description,
    });
  },
};