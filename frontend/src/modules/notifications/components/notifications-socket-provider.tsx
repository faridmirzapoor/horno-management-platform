"use client";

import { useNotificationsSocket } from "../hooks/use-notifications-socket";

export function NotificationsSocketProvider() {
  useNotificationsSocket({ enabled: true });
  return null;
}