"use client";

import Link from "next/link";
import { Bell, Inbox } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { useUnreadCount } from "../hooks/use-unread-count";
import { useNotifications } from "../hooks/use-notifications";
import { NotificationItem } from "./notification-item";
import { useAuth } from "@/core/auth/auth-provider";

export function NotificationBell() {
  const { isAuthenticated, isLoading } = useAuth();
  const enabled = !isLoading && isAuthenticated;

  const unreadQuery = useUnreadCount({ enabled });
  const listQuery = useNotifications({}, 1, { enabled });

  const unread = unreadQuery.data?.unread_count ?? 0;
  const notifications = (listQuery.data?.results ?? []).slice(0, 5);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-10 w-10 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="اعلان‌ها"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-bold text-white shadow-md ring-2 ring-background">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      {/* عرض پنل به 400px افزایش یافت */}
      <DropdownMenuContent align="end" className="w-[400px] p-0 rounded-xl shadow-2xl border-border/60 overflow-hidden">
        {/* هدر پنل */}
        <div className="flex items-center justify-between bg-muted/30 px-5 py-3.5 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-primary" />
            <span className="text-base font-semibold">اعلان‌ها</span>
            {unread > 0 && (
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                {unread} جدید
              </span>
            )}
          </div>
        </div>

        {/* لیست اعلان‌ها */}
        <div className="max-h-[420px] overflow-y-auto p-2">
          {listQuery.isPending ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-lg bg-muted/60" />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted/50">
                <Inbox className="h-7 w-7 text-muted-foreground/50" />
              </div>
              <p className="text-sm text-muted-foreground">اعلان جدیدی ندارید</p>
            </div>
          ) : (
            notifications.map((n) => (
              <NotificationItem key={n.id} notification={n} compact />
            ))
          )}
        </div>

        <DropdownMenuSeparator className="my-0" />

        {/* فوتر پنل */}
        <Link
          href="/dashboard/notifications"
          className="flex items-center justify-center gap-2 bg-muted/10 px-5 py-3 text-sm font-medium text-primary hover:bg-muted/30 transition-colors"
        >
          مشاهده همه اعلان‌ها
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}