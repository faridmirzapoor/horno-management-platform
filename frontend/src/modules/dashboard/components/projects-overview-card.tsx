"use client";

import Link from "next/link";
import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/cn";
import { PROJECT_STATUS_LABELS } from "@/modules/projects/constants";
import type { ProjectStatus } from "@/modules/projects/types/project";
import type { ProjectsOverview } from "@/modules/projects/types/overview";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderKanban,
} from "lucide-react";

const STATUS_STYLES: Record<
  ProjectStatus,
  { bg: string; dot: string; text: string; ring: string }
> = {
  planning: {
    bg: "bg-violet-50",
    dot: "bg-violet-500",
    text: "text-violet-700",
    ring: "ring-violet-200",
  },
  active: {
    bg: "bg-sky-50",
    dot: "bg-sky-500",
    text: "text-sky-700",
    ring: "ring-sky-200",
  },
  on_hold: {
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    text: "text-amber-800",
    ring: "ring-amber-200",
  },
  completed: {
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
  },
  cancelled: {
    bg: "bg-gray-50",
    dot: "bg-gray-400",
    text: "text-gray-500",
    ring: "ring-gray-200",
  },
};

export function ProjectsOverviewCard({
  data,
  isLoading,
}: {
  data: ProjectsOverview | undefined;
  isLoading: boolean;
}) {
  if (isLoading || !data) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
        </div>
      </div>
    );
  }

  const activeProjects = data.projects.filter(
    (p) => p.status !== "completed" && p.status !== "cancelled",
  );
  const featured =
    activeProjects.length > 0
      ? activeProjects.reduce((best, p) =>
          p.progress_percent > best.progress_percent ? p : best,
        )
      : null;
  const rest = data.projects.filter((p) => p.id !== featured?.id).slice(0, 4);

  return (
    <div className="space-y-3">
      {/* هدر ساده — یک خط زیر */}
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div className="flex items-center gap-2">
          <FolderKanban className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">پروژه‌ها</h2>
          <span className="text-[11px] text-muted-foreground">
            {data.total_projects} پروژه • {data.total_contents} کانتنت
          </span>
        </div>
        <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
          <Link href="/dashboard/projects">
            همه
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {/* محتوا */}
      <div className="space-y-3">
        {/* پروژهٔ شاخص */}
        {featured && (
          <Link
            href={`/dashboard/projects/${featured.id}`}
            className="group block"
          >
            <div className="relative overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br from-card via-card to-primary/[0.03] p-3 transition-all hover:border-primary/40 hover:shadow-sm">
              <div className="absolute end-3 top-3">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1",
                    STATUS_STYLES[featured.status].bg,
                    STATUS_STYLES[featured.status].text,
                    STATUS_STYLES[featured.status].ring,
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      STATUS_STYLES[featured.status].dot,
                    )}
                  />
                  {PROJECT_STATUS_LABELS[featured.status]}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                  <svg className="absolute h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      className="text-muted"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${(featured.progress_percent / 100) * 150.8} 150.8`}
                      className={cn(
                        "transition-all",
                        featured.progress_percent >= 100
                          ? "text-emerald-500"
                          : "text-primary",
                      )}
                    />
                  </svg>
                  <span
                    className={cn(
                      "text-sm font-bold tabular-nums",
                      featured.progress_percent >= 100
                        ? "text-emerald-600"
                        : "text-primary",
                    )}
                  >
                    {featured.progress_percent.toFixed(0)}%
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <h3 className="truncate text-sm font-semibold group-hover:text-primary">
                      {featured.name}
                    </h3>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  {featured.code && (
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {featured.code}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      {featured.completed_tasks}/{featured.total_tasks} تسک
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium">
                      <FolderKanban className="h-3 w-3 text-primary" />
                      {featured.completed_contents}/{featured.contents_count} کانتنت
                    </span>
                    {featured.overdue_tasks > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
                        <Clock className="h-3 w-3" />
                        {featured.overdue_tasks} سررسید
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* بقیه پروژه‌ها */}
        {rest.length > 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {rest.map((p) => (
              <ProjectTile key={p.id} project={p} />
            ))}
          </div>
        )}

        {data.projects.length === 0 && (
          <div className="rounded-xl border border-dashed py-8 text-center">
            <FolderKanban className="mx-auto mb-2 h-6 w-6 text-muted-foreground/50" />
            <p className="text-xs text-muted-foreground">
              هنوز پروژه‌ای ثبت نشده است.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Tile کوچک ----------
function ProjectTile({
  project,
}: {
  project: ProjectsOverview["projects"][number];
}) {
  const style = STATUS_STYLES[project.status];
  const initials = project.name
    .split(" ")
    .map((w) => w.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Link
      href={`/dashboard/projects/${project.id}`}
      className="group flex flex-col gap-1.5 rounded-xl border border-border/60 bg-card p-3 transition-all hover:border-primary/40 hover:shadow-sm"
    >
      <div className="flex items-center gap-2.5">
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-bold text-primary">
          {initials}
          <span
            className={cn(
              "absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-card",
              style.dot,
            )}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold group-hover:text-primary">
            {project.name}
          </div>
          {project.code && (
            <div className="font-mono text-[10px] text-muted-foreground">
              {project.code}
            </div>
          )}
        </div>
        <span
          className={cn(
            "shrink-0 text-sm font-bold tabular-nums",
            project.progress_percent >= 100
              ? "text-emerald-600"
              : "text-primary",
          )}
        >
          {project.progress_percent.toFixed(0)}%
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1",
            style.bg,
            style.text,
            style.ring,
          )}
        >
          <span className={cn("h-1 w-1 rounded-full", style.dot)} />
          {PROJECT_STATUS_LABELS[project.status]}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {project.completed_tasks}/{project.total_tasks} تسک
        </span>
      </div>

      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full",
            project.progress_percent >= 100
              ? "bg-emerald-500"
              : "bg-primary",
          )}
          style={{
            width: `${Math.min(100, project.progress_percent)}%`,
          }}
        />
      </div>
    </Link>
  );
}