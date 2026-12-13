"use client";

import Link from "next/link";
import { Skeleton } from "@/shared/ui/skeleton";
import { cn } from "@/shared/lib/cn";
import { TASK_STATUS_LABELS } from "@/modules/projects/constants";
import type { TaskStatus } from "@/modules/projects/types/task";
import type { RecentTaskActivityItem } from "@/modules/projects/types/supervision";

const EVENT_LABELS: Record<RecentTaskActivityItem["event_type"], string> = {
  created: "ایجاد",
  status_changed: "تغییر وضعیت",
  assigned: "تغییر مسئول",
  updated: "به‌روزرسانی",
};

export function RecentActivityList({
  items,
  isLoading,
}: {
  items: RecentTaskActivityItem[] | undefined;
  isLoading: boolean;
}) {
  if (isLoading || !items) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-xs text-muted-foreground">
        فعالیتی ثبت نشده است.
      </p>
    );
  }

  return (
    <ul className="space-y-1.5 text-xs">
      {items.slice(0, 8).map((a) => (
        <li
          key={a.id}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-border/60 bg-card px-3 py-2 transition-colors hover:bg-muted/30"
        >
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium">
            {EVENT_LABELS[a.event_type]}
          </span>
          <span className="max-w-[180px] truncate font-medium">
            {a.task_title}
          </span>
          {a.event_type === "status_changed" && (
            <span className="text-muted-foreground">
              {TASK_STATUS_LABELS[a.from_status as TaskStatus] ?? a.from_status} →{" "}
              {TASK_STATUS_LABELS[a.to_status as TaskStatus] ?? a.to_status}
            </span>
          )}
          {a.actor_name && (
            <span className="text-muted-foreground">توسط {a.actor_name}</span>
          )}
          <span className="ms-auto text-[10px] text-muted-foreground">
            {new Date(a.created_at).toLocaleString("fa-IR")}
          </span>
        </li>
      ))}
    </ul>
  );
}