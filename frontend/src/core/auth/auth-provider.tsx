"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/shared/ui/skeleton";
import { authApi } from "./auth.api";
import { storage } from "./storage";
import { normalizePermission } from "./permissions";
import type {
  AuthUser,
  OrganizationSummary,
  PasswordChangeInput,
} from "./types";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loadError: Error | null;
  reload: () => Promise<void>;
  orgId: string | null;
  organization: OrganizationSummary | null;
  organizations: OrganizationSummary[];
  isOwner: boolean;
  permissions: ReadonlySet<string>;
  /** آیا کاربر مجوز کد داده‌شده را دارد؟ (aliasها نرمال می‌شوند) */
  can: (code?: string) => boolean;
  /** آیا کاربر حداقل یکی از کدها را دارد؟ */
  canAny: (codes: string[]) => boolean;
  /** آیا کاربر همهٔ کدها را دارد؟ */
  canAll: (codes: string[]) => boolean;
  switchOrganization: (id: string) => void;
  login: (username: string, password: string) => Promise<AuthUser>;
  changePassword: (input: PasswordChangeInput) => Promise<void>;
  logout: () => Promise<void>;
  revokeAllSessions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const ME_KEY = ["auth", "me"] as const;
const getNoSessionSnapshot = () => false;
const getNoOrganizationSnapshot = () => null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const router = useRouter();
  const hasSession = useSyncExternalStore(
    storage.subscribe,
    storage.hasSession,
    getNoSessionSnapshot,
  );
  const orgId = useSyncExternalStore(
    storage.subscribe,
    storage.getOrgId,
    getNoOrganizationSnapshot,
  );

  useEffect(() => {
    storage.purgeLegacyTokens();
  }, []);

  const meQuery = useQuery({
    queryKey: ME_KEY,
    queryFn: authApi.session,
    enabled: hasSession === true,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  const user = meQuery.data ?? null;
  const organizations = useMemo(() => user?.organizations ?? [], [user]);
  const organization: OrganizationSummary | null =
    organizations.find((o) => o.organization_id === orgId) ??
    organizations[0] ??
    null;

  useEffect(() => {
    if (!user) return;
    const id = organization?.organization_id ?? null;
    if (id !== orgId) {
      storage.setOrgId(id);
    }
  }, [user, organization?.organization_id, orgId]);

  const permissions = useMemo<ReadonlySet<string>>(
    () => new Set(organization?.permissions ?? []),
    [organization],
  );
  const isOwner = user?.access.platform.is_owner ?? false;

  const can = useCallback(
    (code?: string) => {
      if (!code) return true;
      if (isOwner) return true;
      const canonical = normalizePermission(code);
      return !!canonical && permissions.has(canonical);
    },
    [isOwner, permissions],
  );

  const canAny = useCallback(
    (codes: string[]) => {
      if (isOwner) return true;
      return codes.some((c) => {
        const canonical = normalizePermission(c);
        return !!canonical && permissions.has(canonical);
      });
    },
    [isOwner, permissions],
  );

  const canAll = useCallback(
    (codes: string[]) => {
      if (isOwner) return true;
      return codes.every((c) => {
        const canonical = normalizePermission(c);
        return !!canonical && permissions.has(canonical);
      });
    },
    [isOwner, permissions],
  );

  const login = useCallback(
    async (username: string, password: string) => {
      await authApi.login(username, password);
      const session = await authApi.session();
      storage.markSession();
      qc.clear();
      qc.setQueryData(ME_KEY, session);

      const stored = storage.getOrgId();
      const selected =
        session.organizations.find((item) => item.organization_id === stored) ??
        session.organizations[0] ??
        null;
      storage.setOrgId(selected?.organization_id ?? null);
      return session;
    },
    [qc],
  );

  const changePassword = useCallback(
    async (input: PasswordChangeInput) => {
      await authApi.changePassword(input);
      await qc.invalidateQueries({ queryKey: ME_KEY });
    },
    [qc],
  );

  const clearSession = useCallback(() => {
    storage.clear();
    qc.clear();
    router.replace("/login");
  }, [qc, router]);

  const logout = useCallback(async () => {
    await authApi.logout();
    clearSession();
  }, [clearSession]);

  const revokeAllSessions = useCallback(async () => {
    await authApi.revokeAllSessions();
    clearSession();
  }, [clearSession]);

  const switchOrganization = useCallback(
    (id: string) => {
      storage.setOrgId(id);
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth" });
    },
    [qc],
  );

  const value: AuthContextValue = {
    user,
    isLoading: hasSession && meQuery.isPending,
    isAuthenticated: !!user,
    loadError: user ? null : ((meQuery.error as Error | null) ?? null),
    reload: async () => {
      await meQuery.refetch();
    },
    orgId: organization?.organization_id ?? null,
    organization,
    organizations,
    isOwner,
    permissions,
    can,
    canAny,
    canAll,
    switchOrganization,
    login,
    changePassword,
    logout,
    revokeAllSessions,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth باید داخل AuthProvider استفاده شود");
  return ctx;
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const {
    isLoading,
    isAuthenticated,
    loadError,
    reload,
    logout,
  } = useAuth();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout() {
    setLogoutError(null);
    try {
      await logout();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "خروج از حساب انجام نشد.",
      );
    }
  }

  useEffect(() => {
    if (isLoading || loadError) return;
    if (!isAuthenticated) {
      storage.clear();
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, loadError, router]);

  if (loadError) {
    return (
      <div className="mx-auto mt-24 max-w-md space-y-3 text-center">
        <p className="font-semibold">دریافت اطلاعات حساب ممکن نشد</p>
        <p className="text-sm text-muted-foreground">{loadError.message}</p>
        {logoutError && (
          <p role="alert" className="text-sm text-destructive">
            {logoutError}
          </p>
        )}
        <div className="flex justify-center gap-4 text-sm">
          <button className="text-primary underline" onClick={reload}>
            تلاش مجدد
          </button>
          <button
            className="text-muted-foreground underline"
            onClick={() => void handleLogout()}
          >
            خروج از حساب
          </button>
        </div>
      </div>
    );
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}