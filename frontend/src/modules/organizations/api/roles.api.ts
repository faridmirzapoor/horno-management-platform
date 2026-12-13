import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type {
  PermissionListResponse,
  Role,
  RoleListResponse,
} from "../types/role";
import type {
  RoleCreateParsed,
  RoleUpdateInput,
} from "../schemas/role.schema";

function cleanBody<T extends Record<string, unknown>>(input: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

export const rolesApi = {
  list: async (): Promise<Role[]> => {
    const res = await api.get<RoleListResponse>(endpoints.roles.list());
    return res.results;
  },

  detail: (roleId: number): Promise<Role> => {
    return api.get<Role>(endpoints.roles.detail(roleId));
  },

  create: (input: RoleCreateParsed): Promise<Role> => {
    return api.post<Role>(endpoints.roles.create(), cleanBody(input));
  },

  update: (roleId: number, input: RoleUpdateInput): Promise<Role> => {
    return api.patch<Role>(endpoints.roles.detail(roleId), cleanBody(input));
  },

  remove: (roleId: number): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(endpoints.roles.detail(roleId));
  },

  /** فهرست کل مجوزهای سامانه — GET /authorization/permissions/ */
  listPermissions: async (params?: {
    app_code?: string;
    resource?: string;
  }): Promise<PermissionListResponse["results"]> => {
    const res = await api.get<PermissionListResponse>("/authorization/permissions", {
      params,
    });
    return res.results;
  },
};