"use client";

import { cn } from "@/shared/lib/cn";
import { PROJECT_STATUS_LABELS } from "../../constants";
import type { ProjectStatus } from "../../types/project";

const STYLES: Record<
  ProjectStatus,
  { bg: string; dot: string; text: string; ring: string }
> = {
  planning: {
    bg: "bg-violet-50",
    dot: "bg-violet-500",
    text: "text-violet-700",
    ring: "ring-violet-200",
  },
  active: {
    bg: "bg-sky-50",
    dot: "bg-sky-500",
    text: "text-sky-700",
    ring: "ring-sky-200",
  },
  on_hold: {
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    text: "text-amber-800",
    ring: "ring-amber-200",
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

interface Props {
  status: ProjectStatus;
  size?: "sm" | "default" | "lg";
}

const SIZES = {
  sm: "gap-1 px-2 py-0.5 text-[11px] [&>span]:h-1 [&>span]:w-1",
  default: "gap-1.5 px-2.5 py-1 text-xs [&>span]:h-1.5 [&>span]:w-1.5",
  lg: "gap-2 px-3 py-1.5 text-sm [&>span]:h-2 [&>span]:w-2",
};

export function ProjectStatusBadge({ status, size = "default" }: Props) {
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
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}