"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { notificationsApi } from "../api/notifications.api";
import { notificationKeys } from "../queries/keys";

export function useNotifications(
  params: { unread?: boolean; category?: string; product_id?: string } = {},
  page = 1,
  options?: { enabled?: boolean },
) {
  const { orgId } = useAuth();
  return useQuery({
    queryKey: [...notificationKeys.list(params), orgId ?? "", page],
    queryFn: () => notificationsApi.organizationInbox(orgId!, page, params),
    enabled: !!orgId && (options?.enabled ?? true),
    staleTime: 15_000,
    retry: false,
  });
}