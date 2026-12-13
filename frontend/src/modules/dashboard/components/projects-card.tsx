"use client";

import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { faDate, faNumber } from "@/shared/lib/format";
import { useProjectOverview } from "../hooks";
import { PROJECT_PRIORITY_LABEL, PROJECT_STATUS_LABEL, PROJECT_STATUS_STYLE } from "../types";
import { WidgetState } from "./widget-state";

export function ProjectsCard() {
  const q = useProjectOverview();

  // پروژه‌های فعال و عقب‌افتاده اول بیایند
  const projects = [...(q.data?.projects ?? [])]
    .sort((a, b) => {
      const rank = (p: typeof a) => (p.overdue_tasks > 0 ? 0 : p.status === "active" ? 1 : 2);
      return rank(a) - rank(b);
    })
    .slice(0, 6);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <FolderKanban className="size-4 text-primary" />
          پروژه‌ها
        </CardTitle>
        <Link href="/dashboard/projects" className="text-xs font-medium text-primary hover:underline">
          همه‌ی پروژه‌ها
        </Link>
      </CardHeader>

      <CardContent>
        <WidgetState
          isLoading={q.isPending}
          error={q.error}
          onRetry={() => q.refetch()}
          isEmpty={projects.length === 0}
          emptyText="هنوز پروژه‌ای ثبت نشده است"
        >
          <ul className="divide-y">
            {projects.map((p) => {
              const pct = Math.round(p.progress_percent);
              return (
                <li key={p.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <Link href={`/dashboard/projects/${p.id}`} className="min-w-0 truncate text-sm font-medium hover:text-primary">
                      {p.name}
                    </Link>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${PROJECT_STATUS_STYLE[p.status]}`}>
                      {PROJECT_STATUS_LABEL[p.status]}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-9 text-end text-xs tabular-nums text-muted-foreground">٪{faNumber(pct)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                    <span>
                      {faNumber(p.completed_tasks)} از {faNumber(p.total_tasks)} تسک
                    </span>
                    <span>اولویت: {PROJECT_PRIORITY_LABEL[p.priority]}</span>
                    <span>موعد: {faDate(p.due_date)}</span>
                    {p.overdue_tasks > 0 && (
                      <span className="font-medium text-red-600 dark:text-red-300">{faNumber(p.overdue_tasks)} تسک عقب‌افتاده</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </WidgetState>
      </CardContent>
    </Card>
  );
}