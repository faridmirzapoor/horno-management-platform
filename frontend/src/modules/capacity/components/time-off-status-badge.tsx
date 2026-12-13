"use client";

import { cn } from "@/shared/lib/cn";
import type { TimeOffStatus } from "../types/capacity";

const STYLES: Record<
  TimeOffStatus,
  { label: string; bg: string; dot: string; text: string; ring: string }
> = {
  pending: {
    label: "در انتظار",
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    text: "text-amber-800",
    ring: "ring-amber-200",
  },
  approved: {
    label: "تأییدشده",
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
  },
  cancelled: {
    label: "لغوشده",
    bg: "bg-gray-50",
    dot: "bg-gray-400",
    text: "text-gray-600",
    ring: "ring-gray-200",
  },
};

export function TimeOffStatusBadge({ status }: { status: TimeOffStatus }) {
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
      {s.label}
    </span>
  );
}