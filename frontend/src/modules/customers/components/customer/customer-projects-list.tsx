"use client";

import Link from "next/link";
import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";
import { PROJECT_STATUS_LABELS, PROJECT_PRIORITY_LABELS } from "@/modules/projects/constants";
import type { Project } from "@/modules/projects/types/project";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";

interface Props {
  projects: Project[];
  isLoading?: boolean;
}

export function CustomerProjectsList({ projects, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        هنوز پروژه‌ای برای این مشتری ثبت نشده است.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {projects.map((p) => (
        <li key={p.id} className="rounded-md border p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/dashboard/projects/${p.id}`}
                className="font-medium hover:underline"
              >
                {p.name}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{PROJECT_STATUS_LABELS[p.status]}</span>
                <span>•</span>
                <span>اولویت {PROJECT_PRIORITY_LABELS[p.priority]}</span>
                {p.code && (
                  <>
                    <span>•</span>
                    <span className="font-mono">{p.code}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">
                {p.completed_tasks}/{p.total_tasks} تسک
              </span>
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${Math.min(100, p.progress_percent)}%` }}
                />
              </div>
              <span className="tabular-nums text-muted-foreground">
                {p.progress_percent.toFixed(0)}%
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}