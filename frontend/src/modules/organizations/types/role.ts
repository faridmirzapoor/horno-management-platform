export interface Role {
  id: number;
  organization_id: number;
  name: string;
  slug: string;
  description: string;
  is_system: boolean;
  is_active: boolean;
  permission_codes: string[];
  member_count: number;
  created_at: string;
  updated_at: string;
}

export interface RoleListResponse {
  results: Role[];
}

export interface PermissionItem {
  id: number;
  code: string;
  app_code: string;
  resource: string;
  action: string;
  name: string;
  description: string;
}

export interface PermissionListResponse {
  results: PermissionItem[];
}