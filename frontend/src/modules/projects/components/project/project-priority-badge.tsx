"use client";

import { cn } from "@/shared/lib/cn";
import { PROJECT_PRIORITY_LABELS } from "../../constants";
import type { ProjectPriority } from "../../types/project";
import { ArrowDown, ArrowRight, ArrowUp, Flame } from "lucide-react";

const STYLES: Record<
  ProjectPriority,
  { bg: string; text: string; ring: string; Icon: typeof ArrowDown }
> = {
  low: {
    bg: "bg-slate-50",
    text: "text-slate-600",
    ring: "ring-slate-200",
    Icon: ArrowDown,
  },
  medium: {
    bg: "bg-sky-50",
    text: "text-sky-700",
    ring: "ring-sky-200",
    Icon: ArrowRight,
  },
  high: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    ring: "ring-orange-200",
    Icon: ArrowUp,
  },
  critical: {
    bg: "bg-red-50",
    text: "text-red-700",
    ring: "ring-red-200",
    Icon: Flame,
  },
};

interface Props {
  priority: ProjectPriority;
  size?: "sm" | "default" | "lg";
}

const SIZES = {
  sm: "gap-1 px-2 py-0.5 text-[11px] [&>svg]:h-3 [&>svg]:w-3",
  default: "gap-1.5 px-2.5 py-1 text-xs [&>svg]:h-3.5 [&>svg]:w-3.5",
  lg: "gap-2 px-3 py-1.5 text-sm [&>svg]:h-4 [&>svg]:w-4",
};

export function ProjectPriorityBadge({ priority, size = "default" }: Props) {
  const s = STYLES[priority];
  const Icon = s.Icon;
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
      <Icon />
      {PROJECT_PRIORITY_LABELS[priority]}
    </span>
  );
}