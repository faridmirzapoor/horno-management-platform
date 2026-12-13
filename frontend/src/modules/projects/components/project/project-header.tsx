"use client";

import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import {
  PROJECT_PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
} from "../../constants";
import type { Project } from "../../types/project";
import { Pencil, Trash2 } from "lucide-react";

interface Props {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}

export function ProjectHeader({ project, onEdit, onDelete }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">{project.name}</h1>
            {project.code && (
              <span className="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">
                {project.code}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {PROJECT_STATUS_LABELS[project.status]} • اولویت{" "}
            {PROJECT_PRIORITY_LABELS[project.priority]}
            {project.manager_name ? ` • مدیر: ${project.manager_name}` : ""}
            {project.customer_name ? ` • مشتری: ${project.customer_name}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <Can code={PERMS.projectWrite}>
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil className="me-1 h-4 w-4" />
              ویرایش
            </Button>
          </Can>
          <Can code={PERMS.projectDelete}>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={onDelete}
            >
              <Trash2 className="me-1 h-4 w-4" />
              حذف
            </Button>
          </Can>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-md border p-3 text-xs sm:grid-cols-5">
        <div>
          <div className="text-muted-foreground">پیشرفت</div>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary"
                style={{ width: `${Math.min(100, project.progress_percent)}%` }}
              />
            </div>
            <span className="tabular-nums">
              {project.progress_percent.toFixed(0)}%
            </span>
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">تسک‌ها</div>
          <div className="mt-1 font-semibold">
            {project.completed_tasks}/{project.total_tasks}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">کانتنت‌ها</div>
          <div className="mt-1 font-semibold">
            {project.completed_contents}/{project.contents_count}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">سررسیدگذشته</div>
          <div
            className={`mt-1 font-semibold ${
              project.overdue_tasks > 0 ? "text-destructive" : ""
            }`}
          >
            {project.overdue_tasks}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">موعد تحویل</div>
          <div className="mt-1 font-semibold">{project.due_date ?? "—"}</div>
        </div>
      </div>
    </div>
  );
}