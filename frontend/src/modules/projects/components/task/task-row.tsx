"use client";

import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PROJECT_PERMS } from "../../permissions";
import type { Task, TaskStatus } from "../../types/task";
import { TASK_STATUS_LABELS } from "../../constants";
import { Pencil, Trash2 } from "lucide-react";
import { ALLOWED_TRANSITIONS } from "../../types/task";
import { TaskStatusBadge } from "./task-status-badge";
import { TaskPriorityBadge } from "./task-priority-badge";

interface Props {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onTransition: (status: TaskStatus) => void;
  isTransitioning?: boolean;
}

export function TaskRow({
  task,
  onEdit,
  onDelete,
  onTransition,
  isTransitioning,
}: Props) {
  const allowed = Array.from(ALLOWED_TRANSITIONS[task.status]);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border p-2 text-sm">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate font-medium">{task.title}</span>
          <TaskStatusBadge status={task.status} />
          <TaskPriorityBadge priority={task.priority} />
          {task.is_overdue && (
            <span className="rounded-md border border-destructive/40 bg-destructive/10 px-1.5 py-0.5 text-xs text-destructive">
              سررسید گذشته
            </span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {task.assignee_name && <span>مسئول: {task.assignee_name}</span>}
          {task.due_date && <span>موعد: {task.due_date}</span>}
          {task.estimated_minutes && <span>تخمین: {task.estimated_minutes} دقیقه</span>}
        </div>
      </div>

      <Can code={PROJECT_PERMS.taskWrite}>
        {allowed.length > 0 && (
          <select
            className="h-8 rounded-md border bg-background px-2 text-xs"
            value=""
            disabled={isTransitioning}
            onChange={(e) => {
              const v = e.target.value as TaskStatus;
              if (v) onTransition(v);
            }}
          >
            <option value="">تغییر وضعیت...</option>
            {allowed.map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        )}
      </Can>

      <div className="flex items-center gap-1">
        <Can code={PROJECT_PERMS.taskWrite}>
          <Button variant="ghost" size="icon" onClick={onEdit} aria-label="ویرایش">
            <Pencil className="h-4 w-4" />
          </Button>
        </Can>
        <Can code={PROJECT_PERMS.taskDelete}>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive"
            onClick={onDelete}
            aria-label="حذف"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </Can>
      </div>
    </div>
  );
}