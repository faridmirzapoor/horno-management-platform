"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/shared/lib/cn";
import { NotificationIcon } from "./notification-icon";
import type { Notification, OrganizationInboxItem } from "../types/notification";
import { useMarkRead } from "../hooks/use-notification-mutations";

interface Props {
  notification: Notification | OrganizationInboxItem;
  /** در dropdown → compact */
  compact?: boolean;
  /** بستن dropdown بعد از کلیک */
  onNavigate?: () => void;
}

function relativeTime(iso: string): string {
  const now = Date.now();
  const t = new Date(iso).getTime();
  const diff = Math.floor((now - t) / 1000);

  if (diff < 60) return "همین حالا";
  if (diff < 3600) return `${Math.floor(diff / 60)} دقیقه پیش`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ساعت پیش`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} روز پیش`;
  return new Date(iso).toLocaleDateString("fa-IR");
}

export function NotificationItem({ notification, compact, onNavigate }: Props) {
  const router = useRouter();
  const markRead = useMarkRead();
  const isOrganizationInbox = "is_pinned" in notification;
  const isRead = isOrganizationInbox
    ? notification.read_at !== null
    : notification.is_read;
  const title = notification.title;
  const body = notification.body;
  const createdAt = notification.created_at;
  const actorName = isOrganizationInbox ? null : notification.actor_name;
  const actionUrl = isOrganizationInbox ? null : notification.action_url;

  const handleClick = () => {
    if (!isRead) {
      markRead.mutate(String(notification.id));
    }
    onNavigate?.();
    if (actionUrl) {
      router.push(actionUrl);
    }
  };

  const content = (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors",
        "hover:bg-muted/60",
        !isRead && "bg-primary/5",
      )}
    >
      {isOrganizationInbox ? (
        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
      ) : (
        <NotificationIcon eventType={notification.event_type} />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={cn(
              "line-clamp-1 text-sm",
              isRead ? "font-medium" : "font-semibold",
            )}
          >
            {title}
          </p>
          {!isRead && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          )}
        </div>
        {!compact && body && (
          <p className="mt-0.5 line-clamp-2 whitespace-pre-wrap text-xs text-muted-foreground">
            {body}
          </p>
        )}
        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
          {actorName && <span>{actorName}</span>}
          <span>{relativeTime(createdAt)}</span>
          {!isOrganizationInbox && notification.event_type === "system_announcement" &&
            notification.is_acknowledged && (
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-700">
                تاییدشده
              </span>
            )}
        </div>
      </div>
    </div>
  );

  // اگر action_url هست، با دکمه/کلیک می‌رود؛ وگرنه فقط mark-read
  if (actionUrl || isOrganizationInbox) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="block w-full text-start"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="block w-full">
      {content}
    </div>
  );
}