"use client";

import { cn } from "@/shared/lib/cn";
import type { MembershipStatus } from "../../types/membership";

const STYLES: Record<
  MembershipStatus,
  { label: string; bg: string; dot: string; text: string; ring: string }
> = {
  active: {
    label: "فعال",
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
  },
  suspended: {
    label: "تعلیق‌شده",
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    text: "text-amber-800",
    ring: "ring-amber-200",
  },
  removed: {
    label: "حذف‌شده",
    bg: "bg-gray-50",
    dot: "bg-gray-400",
    text: "text-gray-600",
    ring: "ring-gray-200",
  },
};

interface Props {
  status: MembershipStatus;
  size?: "sm" | "default" | "lg";
}

const SIZES = {
  sm: "gap-1 px-2 py-0.5 text-[11px] [&>span]:h-1 [&>span]:w-1",
  default: "gap-1.5 px-2.5 py-1 text-xs [&>span]:h-1.5 [&>span]:w-1.5",
  lg: "gap-2 px-3 py-1.5 text-sm [&>span]:h-2 [&>span]:w-2",
};

export function MemberStatusBadge({ status, size = "default" }: Props) {
  const s = STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium ring-1",
        SIZES[size],
        s.bg,
        s.text,
        s.ring,
      )}
    >
      <span className={cn("shrink-0 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}