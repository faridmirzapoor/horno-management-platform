import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type {
  OrganizationMembershipDetail,
  OrganizationMembershipListResponse,
} from "../types/membership";

export interface MemberFilters {
  role_id?: number;
  search?: string;
  status?: "active" | "suspended" | "removed";
}

function toParams(filters: MemberFilters) {
  const out: Record<string, string | number> = {};
  if (filters.role_id) out.role_id = filters.role_id;
  if (filters.search) out.search = filters.search;
  if (filters.status) out.status = filters.status;
  return out;
}

export interface CreateMemberInput {
  phone?: string;
  username?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  national_code?: string;
  must_change_password?: boolean;
  role_ids?: number[];
}

export interface UpdateMemberInput {
  status?: "active" | "suspended";
  role_ids?: number[];
}

export interface AddMemberResponse {
  member: OrganizationMembershipDetail;
  user_created: boolean;
}

export interface ResetMemberPasswordInput {
  new_password: string;
  new_password_confirm?: string;
  must_change_password?: boolean;
}

export const membersApi = {
  list: async (filters: MemberFilters = {}): Promise<OrganizationMembershipListResponse> => {
    return api.get<OrganizationMembershipListResponse>(endpoints.organizations.members(), {
      params: toParams(filters),
    });
  },

  detail: (memberId: number): Promise<OrganizationMembershipDetail> => {
    return api.get<OrganizationMembershipDetail>(
      endpoints.organizations.member(memberId),
    );
  },

  create: (input: CreateMemberInput): Promise<AddMemberResponse> => {
    return api.post<AddMemberResponse>(endpoints.organizations.members(), input);
  },

  update: (memberId: number, input: UpdateMemberInput): Promise<OrganizationMembershipDetail> => {
    return api.patch<OrganizationMembershipDetail>(
      endpoints.organizations.member(memberId),
      input,
    );
  },

  remove: (memberId: number): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(endpoints.organizations.member(memberId));
  },

  resetPassword: (memberId: number, input: ResetMemberPasswordInput): Promise<{
    detail: string;
    username: string;
    must_change_password: boolean;
  }> => {
    return api.post(
      endpoints.organizations.resetPassword(memberId),
      input,
    );
  },

  assignRoles: (memberId: number, roleIds: number[]): Promise<{ roles: import("../types/membership").MembershipRoleBrief[] }> => {
    return api.put(endpoints.organizations.memberRoles(memberId), {
      role_ids: roleIds,
    });
  },
};