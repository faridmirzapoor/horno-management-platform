"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { notificationsApi } from "../api/notifications.api";
import { notificationKeys } from "../queries/keys";

export function useUnreadCount(options?: { enabled?: boolean }) {
  const { orgId } = useAuth();
  return useQuery({
    queryKey: [...notificationKeys.unreadCount(), orgId ?? ""],
    queryFn: () => notificationsApi.organizationUnreadCount(orgId!),
    enabled: !!orgId && (options?.enabled ?? true),
    staleTime: 30_000,
    retry: false,
  });
}