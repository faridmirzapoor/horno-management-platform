export interface PlatformAccess {
  is_owner: boolean;
  permissions: string[];
  django_permissions: string[];
  managed_service_ids: string[];
}

export interface OrganizationAccess {
  organization_id: string;
  role: string;
  permissions: string[];
  can_transfer_ownership: boolean;
  can_manage_service_managers: boolean;
  managed_service_ids: string[];
}

export interface Access {
  platform: PlatformAccess;
  organizations: OrganizationAccess[];
}

export interface MeResponse {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  access: Access;
}

export interface LoginUser {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
}

export interface LoginResponse {
  user: LoginUser;
  csrf_token: string;
}

export interface OrganizationContext {
  membership_id: string;
  organization_id: string;
  organization_name: string;
  role: string;
  permissions: string[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface OrganizationSummary extends OrganizationContext {
  name: string;
  slug: string;
  is_owner: boolean;
}

export interface AuthUser extends MeResponse {
  full_name: string;
  organizations: OrganizationSummary[];
}

export interface RegistrationInput {
  username: string;
  password: string;
  password_confirm: string;
}

export interface PasswordChangeInput {
  current_password: string;
  new_password: string;
  new_password_confirm: string;
}

export interface SecurityEvent {
  id: string;
  kind:
    | "service_linked"
    | "registered"
    | "login"
    | "logout"
    | "password_changed"
    | "sessions_revoked"
    | "profile_updated";
  created_at: string;
}

export interface UserServiceIdentity {
  id: string;
  product_id: string;
  platform_user_id: string;
  service_user_id: string;
  created_at: string;
}
