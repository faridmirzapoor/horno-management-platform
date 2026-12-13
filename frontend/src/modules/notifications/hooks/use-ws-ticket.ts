"use client";

import { useMutation } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";
import { useAuth } from "@/core/auth/auth-provider";

export function useGetWsTicket() {
  const { orgId } = useAuth();

  return useMutation({
    mutationFn: () => {
      if (!orgId) {
        throw new Error("An active organization is required for a WebSocket ticket.");
      }
      return notificationsApi.getWsTicket(orgId);
    },
  });
}