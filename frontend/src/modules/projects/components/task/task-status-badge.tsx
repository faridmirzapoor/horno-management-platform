"use client";

import { cn } from "@/shared/lib/cn";
import { TASK_STATUS_LABELS } from "../../constants";
import type { TaskStatus } from "../../types/task";

const STYLES: Record<
  TaskStatus,
  { bg: string; dot: string; text: string; ring: string }
> = {
  todo: {
    bg: "bg-slate-50",
    dot: "bg-slate-400",
    text: "text-slate-700",
    ring: "ring-slate-200",
  },
  in_progress: {
    bg: "bg-sky-50",
    dot: "bg-sky-500",
    text: "text-sky-700",
    ring: "ring-sky-200",
  },
  in_review: {
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    text: "text-amber-800",
    ring: "ring-amber-200",
  },
  blocked: {
    bg: "bg-red-50",
    dot: "bg-red-500",
    text: "text-red-700",
    ring: "ring-red-200",
  },
  done: {
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
  },
  cancelled: {
    bg: "bg-gray-50",
    dot: "bg-gray-400",
    text: "text-gray-500 line-through",
    ring: "ring-gray-200",
  },
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const s = STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1",
        s.bg,
        s.text,
        s.ring,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {TASK_STATUS_LABELS[status]}
    </span>
  );
}