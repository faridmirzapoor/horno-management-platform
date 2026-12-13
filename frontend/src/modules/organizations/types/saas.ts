import type { PaginatedResponse } from "@/core/auth/types";

export type OrganizationRole =
  | "owner"
  | "admin"
  | "member"
  | "member_manager"
  | "product_manager"
  | "auditor";

export interface SaaSOrganization {
  id: string;
  name: string;
  created_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  role: OrganizationRole;
  is_active: boolean;
  created_at: string;
}

export interface MembershipAccess {
  membership_id: string;
  role: OrganizationRole;
  overrides: Record<string, boolean>;
  effective_permissions: string[];
}

export interface AccessOptions {
  permissions: Record<string, string>;
  roles: Record<string, string[]>;
}

export interface InvitationStatus {
  id: string;
  kind: "user" | "link" | "email";
  invited_user_id: string | null;
  invited_email: string;
  expires_at: string;
  created_at: string;
  state: "accepted" | "revoked" | "expired" | "pending";
  delivery_status: "manual" | "queued" | "sent" | "failed" | "cancelled";
}

export interface InvitationCreated {
  id: string;
  token: string | null;
  invitation_url: string | null;
  delivery_status: "manual" | "queued";
  expires_at: string;
}

export interface InvitationInspection {
  organization_name: string;
  expires_at: string;
  registration_allowed: boolean;
  kind: "user" | "email" | "link";
}

export interface InvitationRegistrationResponse {
  user: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  membership: Membership;
}

export type MembershipPage = PaginatedResponse<Membership>;
export type InvitationPage = PaginatedResponse<InvitationStatus>;
