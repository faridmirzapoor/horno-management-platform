interface LegacyRoleBrief {
  id: number;
  name: string;
  slug: string;
}

export interface OrgMember {
  id: number;
  organization_id: number;
  user: {
    id: number;
    username: string;
    phone: string | null;
    email: string | null;
    full_name: string;
  };
  is_owner: boolean;
  status: "active" | "suspended" | "removed";
  roles: LegacyRoleBrief[];
}

export interface OrgRole {
  id: number;
  name: string;
  slug: string;
  is_system: boolean;
  is_active: boolean;
}

export interface AddMemberPayload {
  phone: string;
  username: string;
  password: string;
  first_name: string;
  last_name: string;
  email: string | null;
  national_code: string | null;
  must_change_password: boolean;
  role_ids: number[];
}