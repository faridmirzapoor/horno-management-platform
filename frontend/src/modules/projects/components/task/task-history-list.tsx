"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { TASK_STATUS_LABELS } from "../../constants";
import type { TaskStatusHistory, TaskStatus } from "../../types/task";

interface Props {
  history: TaskStatusHistory[];
  isLoading?: boolean;
}

const EVENT_LABELS: Record<TaskStatusHistory["event_type"], string> = {
  created: "ایجاد",
  status_changed: "تغییر وضعیت",
  assigned: "تغییر مسئول",
  updated: "به‌روزرسانی",
};

function statusLabel(v: string): string {
  if (!v) return "—";
  return TASK_STATUS_LABELS[v as TaskStatus] ?? v;
}

export function TaskHistoryList({ history, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <p className="py-6 text-center text-xs text-muted-foreground">
        تاریخچه‌ای ثبت نشده است.
      </p>
    );
  }

  return (
    <ul className="space-y-1.5 text-xs">
      {history.map((h) => (
        <li
          key={h.id}
          className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/20 px-2 py-1.5"
        >
          <span className="rounded bg-background px-1.5 py-0.5">
            {EVENT_LABELS[h.event_type]}
          </span>
          {h.event_type === "status_changed" && (
            <span className="text-muted-foreground">
              {statusLabel(h.from_status)} → {statusLabel(h.to_status)}
            </span>
          )}
          {h.event_type === "assigned" && (
            <span className="text-muted-foreground">
              {h.from_assignee_name ?? "—"} → {h.to_assignee_name ?? "—"}
            </span>
          )}
          {h.actor_name && (
            <span className="text-muted-foreground">توسط {h.actor_name}</span>
          )}
          {h.note && <span className="text-muted-foreground">«{h.note}»</span>}
          <span className="ms-auto text-[10px] text-muted-foreground">
            {new Date(h.created_at).toLocaleString("fa-IR")}
          </span>
        </li>
      ))}
    </ul>
  );
}