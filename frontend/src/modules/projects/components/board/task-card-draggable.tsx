"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/shared/lib/cn";
import { TaskCard } from "../task/task-card";
import type { Task } from "../../types/task";

interface Props {
  task: Task;
  showProject?: boolean;
  href?: string;
  /** اگر false باشد، درگ غیرفعال است (بدون پرمیشن) */
  draggable?: boolean;
}

export function TaskCardDraggable({
  task,
  showProject,
  href,
  draggable = true,
}: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task-${task.id}`,
    data: { task },
    disabled: !draggable,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.5 : 1,
      }}
      className={cn("touch-none", draggable && "cursor-grab active:cursor-grabbing")}
      {...(draggable ? { ...listeners, ...attributes } : {})}
    >
      <TaskCard task={task} showProject={showProject} href={href} />
    </div>
  );
}