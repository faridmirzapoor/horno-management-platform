import { api } from "@/shared/api/client";
import type {
  AuthUser,
  LoginResponse,
  LoginUser,
  MeResponse,
  OrganizationContext,
  PaginatedResponse,
  PasswordChangeInput,
  RegistrationInput,
  SecurityEvent,
  UserServiceIdentity,
} from "./types";

export const authApi = {
  login: (username: string, password: string) =>
    api.post<LoginResponse>(
      "/accounts/login/",
      { username, password },
      { auth: false },
    ),

  me: () => api.get<MeResponse>("/accounts/me/"),

  organizations: async () => {
    const organizations: OrganizationContext[] = [];
    let page = 1;
    let count = Number.POSITIVE_INFINITY;

    while (organizations.length < count) {
      const response = await api.get<
        PaginatedResponse<OrganizationContext>
      >("/accounts/organizations/", { params: { page } });
      count = response.count;
      organizations.push(...response.results);
      if (response.results.length === 0 && organizations.length < count) {
        throw new Error("دریافت کامل فهرست سازمان‌ها انجام نشد.");
      }
      page += 1;
    }

    return organizations;
  },

  session: async (): Promise<AuthUser> => {
    const [me, organizationContexts] = await Promise.all([
      authApi.me(),
      authApi.organizations(),
    ]);

    const organizations = organizationContexts.map((organization) => ({
      ...organization,
      name: organization.organization_name,
      slug: organization.organization_id,
      is_owner: organization.role === "owner",
    }));

    return {
      ...me,
      full_name: `${me.first_name} ${me.last_name}`.trim() || me.username,
      organizations,
    };
  },

  register: (input: RegistrationInput) =>
    api.post<LoginUser>("/accounts/register/", input, { auth: false }),

  changePassword: (input: PasswordChangeInput) =>
    api.post<void>("/accounts/password/change/", input),

  logout: () => api.post<void>("/accounts/logout/"),

  securityEvents: (page = 1) =>
    api.get<PaginatedResponse<SecurityEvent>>("/accounts/security-events/", {
      params: { page },
    }),

  serviceIdentities: (page = 1) =>
    api.get<PaginatedResponse<UserServiceIdentity>>(
      "/accounts/service-identities/",
      { params: { page } },
    ),

  revokeAllSessions: () => api.post<void>("/accounts/sessions/revoke-all/"),
};
