"use client";

import { Badge } from "@/shared/ui/badge";
import { TASK_PRIORITY_LABELS } from "../../constants";
import type { TaskPriority } from "../../types/task";
import { ArrowDown, ArrowRight, ArrowUp, Flame } from "lucide-react";

const STYLES: Record<
  TaskPriority,
  {
    variant: "muted" | "info" | "warning" | "danger";
    Icon: typeof ArrowDown;
  }
> = {
  low: { variant: "muted", Icon: ArrowDown },
  medium: { variant: "info", Icon: ArrowRight },
  high: { variant: "warning", Icon: ArrowUp },
  urgent: { variant: "danger", Icon: Flame },
};

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const s = STYLES[priority];
  const Icon = s.Icon;
  return (
    <Badge variant={s.variant} className="gap-1">
      <Icon className="h-3 w-3" />
      {TASK_PRIORITY_LABELS[priority]}
    </Badge>
  );
}