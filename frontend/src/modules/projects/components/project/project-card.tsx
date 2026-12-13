"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { cn } from "@/shared/lib/cn";
import { ProjectStatusBadge } from "./project-status-badge";
import { ProjectPriorityBadge } from "./project-priority-badge";
import type { Project } from "../../types/project";
import { CalendarDays, ListChecks } from "lucide-react";

function ProgressBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={cn(
          "h-full rounded-full transition-all",
          v >= 100
            ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
            : "bg-gradient-to-r from-primary/80 to-primary",
        )}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/dashboard/projects/${project.id}`} className="block">
      <Card className="h-full transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <CardHeader className="space-y-1.5 p-4 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-1 text-base font-semibold">
                {project.name}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {project.code || "—"}
              </p>
            </div>
            <ProjectStatusBadge status={project.status} />
          </div>
        </CardHeader>

        <CardContent className="space-y-3 p-4 pt-0 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectPriorityBadge priority={project.priority} />
            {project.due_date && (
              <span className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] text-muted-foreground">
                <CalendarDays className="h-3 w-3" />
                {project.due_date}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">پیشرفت</span>
              <span className="font-semibold tabular-nums">
                {project.progress_percent.toFixed(0)}%
              </span>
            </div>
            <ProgressBar value={project.progress_percent} />
          </div>

          <div className="grid grid-cols-3 gap-2 border-t pt-3 text-center text-xs">
            <div>
              <div className="flex items-center justify-center gap-1 text-muted-foreground">
                <ListChecks className="h-3 w-3" />
                تسک
              </div>
              <div className="mt-0.5 font-semibold tabular-nums">
                {project.completed_tasks}/{project.total_tasks}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">کانتنت</div>
              <div className="mt-0.5 font-semibold tabular-nums">
                {project.completed_contents}/{project.contents_count}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">سررسید</div>
              <div
                className={cn(
                  "mt-0.5 font-semibold tabular-nums",
                  project.overdue_tasks > 0 && "text-destructive",
                )}
              >
                {project.overdue_tasks}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
