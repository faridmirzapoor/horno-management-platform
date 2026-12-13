"use client";

import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/shared/lib/cn";
import { TASK_STATUS_LABELS } from "../../constants";
import type { Task, TaskStatus } from "../../types/task";
import { TaskCardDraggable } from "./task-card-draggable";
import { Inbox } from "lucide-react";

interface Props {
  status: TaskStatus;
  tasks: Task[];
  showProject?: boolean;
  taskHref?: (task: Task) => string;
  canDrag?: boolean;
  droppableId?: string;
}

const STATUS_STYLES: Record<
  TaskStatus,
  { dot: string; count: string; headerText: string }
> = {
  todo: {
    dot: "bg-slate-400",
    count: "bg-slate-100 text-slate-600",
    headerText: "text-slate-700",
  },
  in_progress: {
    dot: "bg-sky-500",
    count: "bg-sky-100 text-sky-700",
    headerText: "text-sky-700",
  },
  in_review: {
    dot: "bg-amber-500",
    count: "bg-amber-100 text-amber-800",
    headerText: "text-amber-800",
  },
  blocked: {
    dot: "bg-red-500",
    count: "bg-red-100 text-red-700",
    headerText: "text-red-700",
  },
  done: {
    dot: "bg-emerald-500",
    count: "bg-emerald-100 text-emerald-700",
    headerText: "text-emerald-700",
  },
  cancelled: {
    dot: "bg-gray-400",
    count: "bg-gray-100 text-gray-600",
    headerText: "text-gray-600",
  },
};

export function KanbanColumn({
  status,
  tasks,
  showProject,
  taskHref,
  canDrag = true,
  droppableId,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId ?? `column-${status}`,
    data: { status },
    disabled: !canDrag,
  });

  const s = STATUS_STYLES[status];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-xl border border-border/60 bg-muted/30 transition-all",
        "h-[calc(100vh-16rem)] min-h-[500px]",  // ← ارتفاع پویا
        isOver && canDrag && "bg-primary/5 ring-2 ring-primary/20",
      )}
    >
      {/* هدر چسبنده */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 rounded-t-xl border-b border-border/60 bg-background/80 px-3 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", s.dot)} />
          <span className={cn("text-sm font-semibold", s.headerText)}>
            {TASK_STATUS_LABELS[status]}
          </span>
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
            s.count,
          )}
        >
          {tasks.length}
        </span>
      </div>

      {/* بدنه */}
      <div className="flex-1 space-y-2 overflow-y-auto p-2">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border/60 py-8 text-center">
            <Inbox className="h-4 w-4 text-muted-foreground/50" />
            <p className="text-[11px] text-muted-foreground">
              تسکی در این ستون نیست
            </p>
          </div>
        ) : (
          tasks.map((t) => (
            <TaskCardDraggable
              key={t.id}
              task={t}
              showProject={showProject}
              href={taskHref?.(t)}
              draggable={canDrag}
            />
          ))
        )}
      </div>
    </div>
  );
}