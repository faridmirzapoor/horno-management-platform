export type MembershipStatus = "active" | "suspended" | "removed";

export interface MembershipRoleBrief {
  id: number;
  name: string;
  slug: string;
  is_system: boolean;
}

export interface MemberUser {
  id: number;
  username: string;
  phone: string | null;
  email: string | null;
  first_name: string;
  last_name: string;
  full_name: string;
  avatar: string | null;
  is_phone_verified: boolean;
  must_change_password: boolean;
  is_active: boolean;
  date_joined: string;
  last_login: string | null;
}

export interface OrganizationMembership {
  id: number;
  organization_id: number;
  user: MemberUser;
  is_owner: boolean;
  status: MembershipStatus;
  roles: MembershipRoleBrief[];
  created_at: string;
  updated_at: string;
}

export interface OrganizationMembershipDetail extends OrganizationMembership {
  effective_permissions: string[];
}

export interface OrganizationMembershipListResponse {
  results: OrganizationMembership[];
}