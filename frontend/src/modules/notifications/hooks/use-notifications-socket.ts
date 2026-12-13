"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";
import { notificationKeys } from "../queries/keys";
import { NotificationsSocket } from "../lib/ws-client";
import { useAuth } from "@/core/auth/auth-provider";

export function useNotificationsSocket(options?: { enabled?: boolean }) {
  const qc = useQueryClient();
  const { isAuthenticated, orgId } = useAuth();
  const socketRef = useRef<NotificationsSocket | null>(null);

  const enabled = (options?.enabled ?? true) && isAuthenticated && !!orgId;

  useEffect(() => {
    if (!enabled) return;

    const socket = new NotificationsSocket({
      getTicket: () => notificationsApi.getWsTicket(orgId!),
      onMessage: () => {
        // هر رویداد اعلان → invalidate unread-count و لیست
        // ساختار پیام‌ها در بک‌اند ممکن است متفاوت باشد؛
        // با احتیاط همه را invalidate می‌کنیم.
        void qc.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
        void qc.invalidateQueries({ queryKey: notificationKeys.lists() });

        // اگر لازم شد، اینجا می‌توانیم toast هم نشان دهیم (در مرحله ۳)
      },
      onStateChange: (state) => {
        // در آینده: نمایش وضعیت اتصال در UI
        if (process.env.NODE_ENV === "development") {
          console.debug("[notifications-ws]", state);
        }
      },
    });

    socketRef.current = socket;
    void socket.connect();

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [enabled, orgId, qc]);

  return {
    reconnect: () => void socketRef.current?.connect(),
    disconnect: () => socketRef.current?.disconnect(),
  };
}