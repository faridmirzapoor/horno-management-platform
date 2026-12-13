import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type {
  Customer,
  CustomerListResponse,
  CustomerPortalResponse,
} from "../types/customer";
import type { Project } from "@/modules/projects/types/project";
import type {
  CustomerCreateParsed,
  CustomerPortalParsed,
  CustomerUpdateInput,
} from "../schemas/customer.schema";

export interface CustomerFilters {
  is_active?: boolean;
  search?: string;
}

function toListParams(filters: CustomerFilters) {
  const out: { is_active?: boolean; search?: string } = {};
  if (filters.is_active !== undefined) out.is_active = filters.is_active;
  if (filters.search) out.search = filters.search;
  return out;
}

function cleanBody<T extends Record<string, unknown>>(input: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

export const customersApi = {
  list: async (filters: CustomerFilters = {}): Promise<Customer[]> => {
    const res = await api.get<CustomerListResponse>(endpoints.customers.list(), {
      params: toListParams(filters),
    });
    return res.results;
  },

  detail: (customerId: number): Promise<Customer> => {
    return api.get<Customer>(endpoints.customers.detail(customerId));
  },

  create: (input: CustomerCreateParsed): Promise<Customer> => {
    return api.post<Customer>(endpoints.customers.create(), cleanBody(input));
  },

  update: (customerId: number, input: CustomerUpdateInput): Promise<Customer> => {
    return api.patch<Customer>(
      endpoints.customers.update(customerId),
      cleanBody(input),
    );
  },

  remove: (customerId: number): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(endpoints.customers.remove(customerId));
  },

  enablePortal: (
    customerId: number,
    input: CustomerPortalParsed,
  ): Promise<CustomerPortalResponse> => {
    return api.post<CustomerPortalResponse>(
      endpoints.customers.portalAccess(customerId),
      cleanBody(input),
    );
  },

  disablePortal: (customerId: number): Promise<Customer> => {
    return api.delete<Customer>(endpoints.customers.portalAccess(customerId));
  },

  listProjects: async (customerId: number): Promise<Project[]> => {
    const res = await api.get<{ results: Project[] }>("/projects", {
      params: { customer_id: customerId },
    });
    return res.results;
  },
};