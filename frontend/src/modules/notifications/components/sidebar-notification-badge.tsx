"use client";

import { useUnreadCount } from "../hooks/use-unread-count";
import { useAuth } from "@/core/auth/auth-provider";

export function SidebarNotificationBadge() {
  const { isAuthenticated, isLoading } = useAuth();
  const query = useUnreadCount({ enabled: !isLoading && isAuthenticated });

  const unread = query.data?.unread_count ?? 0;
  if (unread === 0) return null;

  return (
    <span className="ms-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-white group-data-[collapsible=icon]:absolute group-data-[collapsible=icon]:-end-1 group-data-[collapsible=icon]:-top-1 group-data-[collapsible=icon]:ms-0">
      {unread > 99 ? "99+" : unread}
    </span>
  );
}