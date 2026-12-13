"use client";

import Link from "next/link";
import { cn } from "@/shared/lib/cn";
import { TaskPriorityBadge } from "./task-priority-badge";
import type { Task } from "../../types/task";
import { CalendarDays, MessageSquare, Paperclip } from "lucide-react";

interface Props {
  task: Task;
  showProject?: boolean;
  href?: string;
}

export function TaskCard({ task, showProject, href }: Props) {
  const body = (
    <div
      className={cn(
        "group/card space-y-2 rounded-lg border border-border/60 bg-card p-2.5 shadow-sm transition-all",
        href &&
          "cursor-pointer hover:border-primary/40 hover:shadow-md",
      )}
    >
      {/* بج اولویت + عنوان */}
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover/card:text-primary">
          {task.title}
        </p>
        <TaskPriorityBadge priority={task.priority} />
      </div>

      {/* نام پروژه */}
      {showProject && (
        <p className="truncate text-[11px] text-muted-foreground">
          {task.project_name}
          {task.content_title ? ` • ${task.content_title}` : ""}
        </p>
      )}

      {/* فوتر */}
      <div className="flex items-center justify-between gap-2 pt-1">
        {/* مسئول */}
        {task.assignee_name ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10 text-[10px] font-semibold text-primary">
              {task.assignee_name.charAt(0)}
            </span>
            <span className="max-w-[80px] truncate text-[11px] text-muted-foreground">
              {task.assignee_name}
            </span>
          </span>
        ) : (
          <span className="text-[10px] text-muted-foreground/70">
            بدون مسئول
          </span>
        )}

        {/* آیکن‌های فراداده */}
        <div className="flex items-center gap-1.5 text-muted-foreground">
          {task.due_date && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[10px]",
                task.is_overdue
                  ? "bg-destructive/10 text-destructive"
                  : "bg-muted",
              )}
            >
              <CalendarDays className="h-2.5 w-2.5" />
              {task.due_date.slice(5, 10)}
            </span>
          )}
          {task.estimated_minutes != null && (
            <span className="rounded bg-muted px-1 py-0.5 text-[10px]">
              {task.estimated_minutes}د
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {body}
      </Link>
    );
  }
  return body;
}