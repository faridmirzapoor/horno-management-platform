"use client";

import { cn } from "@/shared/lib/cn";
import { CONTENT_STATUS_LABELS } from "../../constants";
import type { ContentStatus } from "../../types/content";

const STYLES: Record<
  ContentStatus,
  { bg: string; dot: string; text: string; ring: string }
> = {
  planned: {
    bg: "bg-violet-50",
    dot: "bg-violet-500",
    text: "text-violet-700",
    ring: "ring-violet-200",
  },
  in_progress: {
    bg: "bg-sky-50",
    dot: "bg-sky-500",
    text: "text-sky-700",
    ring: "ring-sky-200",
  },
  completed: {
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
  },
  cancelled: {
    bg: "bg-gray-50",
    dot: "bg-gray-400",
    text: "text-gray-500",
    ring: "ring-gray-200",
  },
};

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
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
      {CONTENT_STATUS_LABELS[status]}
    </span>
  );
}