"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { notificationsApi } from "../api/notifications.api";
import { notificationKeys } from "../queries/keys";

export function useNotificationPreferences(options?: { enabled?: boolean }) {
  const { orgId } = useAuth();
  return useQuery({
    queryKey: [...notificationKeys.preferences(), orgId ?? ""],
    queryFn: () => notificationsApi.organizationPreferences(orgId!),
    enabled: !!orgId && (options?.enabled ?? true),
    staleTime: 60_000,
    retry: false,
  });
}

export function useUpdateNotificationPreferences() {
  const qc = useQueryClient();
  const { orgId } = useAuth();
  return useMutation({
    mutationFn: (activityEnabled: boolean) =>
      notificationsApi.organizationUpdatePreferences(orgId!, activityEnabled),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: notificationKeys.preferences() });
    },
  });
}