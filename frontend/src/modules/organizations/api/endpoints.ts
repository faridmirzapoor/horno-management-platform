export const endpoints = {
  saasOrganizations: {
    list: () => "/organizations/",
    create: () => "/organizations/",
    detail: (organizationId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/`,
    transferOwnership: (organizationId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/ownership/transfer/`,
    accessOptions: (organizationId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/access-options/`,
    memberships: (organizationId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/memberships/`,
    membership: (organizationId: string, membershipId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/memberships/${encodeURIComponent(membershipId)}/`,
    membershipAccess: (organizationId: string, membershipId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/memberships/${encodeURIComponent(membershipId)}/access/`,
    invitations: (organizationId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/invitations/`,
    revokeInvitation: (organizationId: string, invitationId: string) =>
      `/organizations/${encodeURIComponent(organizationId)}/invitations/${encodeURIComponent(invitationId)}/revoke/`,
  },
  platformOwnershipTransfer: () => "/platform/ownership/transfer/",
  invitations: {
    inspect: () => "/invitations/inspect/",
    register: () => "/invitations/register/",
    accept: () => "/invitations/accept/",
  },
  organizations: {
    current: () => "/organizations/current",
    updateCurrent: () => "/organizations/current",
    members: () => "/organizations/current/members",
    member: (memberId: number) => `/organizations/current/members/${memberId}`,
    memberRoles: (memberId: number) =>
      `/organizations/current/members/${memberId}/roles`,
    resetPassword: (memberId: number) =>
      `/organizations/current/members/${memberId}/reset-password`,
  },
  roles: {
    list: () => "/organizations/current/roles",
    create: () => "/organizations/current/roles",
    detail: (roleId: number) => `/organizations/current/roles/${roleId}`,
  },
} as const;