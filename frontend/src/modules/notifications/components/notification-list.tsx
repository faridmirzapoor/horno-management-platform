"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { NotificationItem } from "./notification-item";
import type { Notification } from "../types/notification";

interface Props {
  notifications: Notification[];
  isLoading: boolean;
  emptyMessage?: string;
}

export function NotificationList({
  notifications,
  isLoading,
  emptyMessage = "اعلانی برای نمایش نیست.",
}: Props) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-16 text-center">
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-1.5">
      {notifications.map((n) => (
        <li key={n.id}>
          <NotificationItem notification={n} />
        </li>
      ))}
    </ul>
  );
}