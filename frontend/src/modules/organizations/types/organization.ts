import { OrganizationMembershipDetail } from "./membership";

export type OrganizationStatus = "active" | "suspended" | "archived";

export interface Organization {
  id: number;
  name: string;
  slug: string;
  owner_id: number;
  phone: string | null;
  logo: string | null;
  description: string;
  status: OrganizationStatus;
  created_at: string;
  updated_at: string;
}

export interface OrganizationContextResponse {
  organization: Organization;
  membership: OrganizationMembershipDetail;
}