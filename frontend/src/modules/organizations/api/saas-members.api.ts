import { api } from "@/shared/api/client";
import type { PaginatedResponse } from "@/core/auth/types";
import { endpoints } from "./endpoints";
import type {
  AccessOptions,
  InvitationCreated,
  InvitationPage,
  Membership,
  MembershipAccess,
  MembershipPage,
  OrganizationRole,
} from "../types/saas";

export interface MembershipUpdateInput {
  role: OrganizationRole;
  is_active: boolean;
}

export interface MembershipAccessInput {
  role: OrganizationRole;
  overrides: Record<string, boolean>;
}

export interface CreateInvitationInput {
  delivery: "link" | "email";
  email?: string;
}

export const saasMembersApi = {
  memberships: (organizationId: string, page = 1) =>
    api.get<MembershipPage>(
      endpoints.saasOrganizations.memberships(organizationId),
      { params: { page } },
    ),

  updateMembership: (
    organizationId: string,
    membershipId: string,
    input: MembershipUpdateInput,
  ) =>
    api.patch<Membership>(
      endpoints.saasOrganizations.membership(organizationId, membershipId),
      input,
    ),

  accessOptions: (organizationId: string) =>
    api.get<AccessOptions>(
      endpoints.saasOrganizations.accessOptions(organizationId),
    ),

  membershipAccess: (organizationId: string, membershipId: string) =>
    api.get<MembershipAccess>(
      endpoints.saasOrganizations.membershipAccess(
        organizationId,
        membershipId,
      ),
    ),

  updateMembershipAccess: (
    organizationId: string,
    membershipId: string,
    input: MembershipAccessInput,
  ) =>
    api.put<MembershipAccess>(
      endpoints.saasOrganizations.membershipAccess(
        organizationId,
        membershipId,
      ),
      input,
    ),

  invitations: (organizationId: string, page = 1) =>
    api.get<InvitationPage>(
      endpoints.saasOrganizations.invitations(organizationId),
      { params: { page } },
    ),

  createInvitation: (
    organizationId: string,
    input: CreateInvitationInput,
  ) =>
    api.post<InvitationCreated>(
      endpoints.saasOrganizations.invitations(organizationId),
      input,
    ),

  revokeInvitation: (organizationId: string, invitationId: string) =>
    api.post<void>(
      endpoints.saasOrganizations.revokeInvitation(
        organizationId,
        invitationId,
      ),
    ),

  inspectInvitation: (token: string) =>
    api.post<
      import("../types/saas").InvitationInspection
    >(
      endpoints.invitations.inspect(),
      { token },
      { auth: false },
    ),

  registerFromInvitation: (input: {
    token: string;
    username: string;
    password: string;
    password_confirm: string;
  }) =>
    api.post<import("../types/saas").InvitationRegistrationResponse>(
      endpoints.invitations.register(),
      input,
      { auth: false },
    ),

  acceptInvitation: (token: string) =>
    api.post<Membership>(endpoints.invitations.accept(), { token }),
};

export type MembershipListResponse = PaginatedResponse<Membership>;
