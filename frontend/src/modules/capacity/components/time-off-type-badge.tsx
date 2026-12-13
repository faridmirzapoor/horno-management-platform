"use client";

import { cn } from "@/shared/lib/cn";
import type { TimeOffLeaveType } from "../types/capacity";

const STYLES: Record<
  TimeOffLeaveType,
  { label: string; bg: string; dot: string; text: string; ring: string }
> = {
  vacation: {
    label: "مرخصی",
    bg: "bg-sky-50",
    dot: "bg-sky-500",
    text: "text-sky-700",
    ring: "ring-sky-200",
  },
  sick: {
    label: "استعلاجی",
    bg: "bg-red-50",
    dot: "bg-red-500",
    text: "text-red-700",
    ring: "ring-red-200",
  },
  holiday: {
    label: "تعطیلی",
    bg: "bg-violet-50",
    dot: "bg-violet-500",
    text: "text-violet-700",
    ring: "ring-violet-200",
  },
  other: {
    label: "سایر",
    bg: "bg-gray-50",
    dot: "bg-gray-400",
    text: "text-gray-600",
    ring: "ring-gray-200",
  },
};

export function TimeOffTypeBadge({ type }: { type: TimeOffLeaveType }) {
  const s = STYLES[type];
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
      {s.label}
    </span>
  );
}