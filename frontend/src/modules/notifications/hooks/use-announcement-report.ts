"use client";

import { useQuery } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";
import { notificationKeys } from "../queries/keys";

export function useAnnouncementReport(batchId: string | null) {
  return useQuery({
    queryKey: notificationKeys.announcementReport(batchId ?? ""),
    queryFn: () => notificationsApi.getAnnouncementReport(batchId!),
    enabled: !!batchId,
    staleTime: 30_000,
    retry: false,
  });
}