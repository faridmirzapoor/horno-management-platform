"use client";

import {
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  MessageSquare,
  Megaphone,
  UserPlus,
  Workflow,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";
import type { NotificationEventType } from "../types/notification";

const ICONS: Record<
  NotificationEventType,
  { Icon: typeof Bell; bg: string; text: string }
> = {
  task_assigned: {
    Icon: UserPlus,
    bg: "bg-sky-100",
    text: "text-sky-700",
  },
  task_status_changed: {
    Icon: CheckCircle2,
    bg: "bg-emerald-100",
    text: "text-emerald-700",
  },
  task_comment: {
    Icon: MessageSquare,
    bg: "bg-violet-100",
    text: "text-violet-700",
  },
  task_reminder: {
    Icon: Clock,
    bg: "bg-amber-100",
    text: "text-amber-700",
  },
  project_completed: {
    Icon: FolderKanban,
    bg: "bg-emerald-100",
    text: "text-emerald-700",
  },
  project_reminder: {
    Icon: CalendarClock,
    bg: "bg-amber-100",
    text: "text-amber-700",
  },
  flow_applied: {
    Icon: Workflow,
    bg: "bg-primary/10",
    text: "text-primary",
  },
  milestone_reached: {
    Icon: CheckCircle2,
    bg: "bg-emerald-100",
    text: "text-emerald-700",
  },
  time_off_reviewed: {
    Icon: CalendarClock,
    bg: "bg-sky-100",
    text: "text-sky-700",
  },
  user_message: {
    Icon: MessageSquare,
    bg: "bg-violet-100",
    text: "text-violet-700",
  },
  system_announcement: {
    Icon: Megaphone,
    bg: "bg-rose-100",
    text: "text-rose-700",
  },
};

export function NotificationIcon({
  eventType,
  className,
}: {
  eventType: NotificationEventType;
  className?: string;
}) {
  const s = ICONS[eventType] ?? {
    Icon: AlertTriangle,
    bg: "bg-muted",
    text: "text-muted-foreground",
  };
  const Icon = s.Icon;
  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
        s.bg,
        s.text,
        className,
      )}
    >
      <Icon className="h-4 w-4" />
    </div>
  );
}