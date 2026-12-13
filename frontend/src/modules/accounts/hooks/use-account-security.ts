"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { authApi } from "@/core/auth/auth.api";
import { useAuth } from "@/core/auth/auth-provider";

export function useAccountSecurity(eventsPage: number, identitiesPage: number) {
  const { revokeAllSessions } = useAuth();

  const eventsQuery = useQuery({
    queryKey: ["account", "security-events", eventsPage],
    queryFn: () => authApi.securityEvents(eventsPage),
  });

  const serviceIdentitiesQuery = useQuery({
    queryKey: ["account", "service-identities", identitiesPage],
    queryFn: () => authApi.serviceIdentities(identitiesPage),
  });

  const revokeSessionsMutation = useMutation({
    mutationFn: revokeAllSessions,
  });

  return { eventsQuery, serviceIdentitiesQuery, revokeSessionsMutation };
}
