"use client";

import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { InfoCard } from "@/shared/components/info-card";
import {
  PROJECT_PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
} from "../constants";
import type { Project } from "../types/project";
import {
  Building2,
  CalendarDays,
  FileText,
  ListChecks,
  Layers,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";

interface Props {
  project: Project;
}

export function ProjectDetailView({ project }: Props) {
  const hasDescription = !!project.description?.trim();

  return (
    <div className="space-y-4">
      {/* توضیحات */}
      <InfoCard title="توضیحات" icon={FileText}>
        {hasDescription ? (
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {project.description}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">توضیحی ثبت نشده است.</p>
        )}
      </InfoCard>

      {/* کارت‌های آماری */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatBox
          label="پیشرفت"
          value={`${project.progress_percent.toFixed(0)}%`}
          hint={`${project.completed_tasks} از ${project.total_tasks} تسک`}
          progress={project.progress_percent}
        />
        <StatBox
          label="تسک‌های فعال"
          value={String(project.active_tasks)}
          hint={`${project.completed_tasks} انجام‌شده`}
        />
        <StatBox
          label="کانتنت‌ها"
          value={`${project.completed_contents}/${project.contents_count}`}
          hint="تکمیل‌شده / کل"
        />
        <StatBox
          label="سررسیدگذشته"
          value={String(project.overdue_tasks)}
          hint="تسک"
          danger={project.overdue_tasks > 0}
        />
      </div>

      {/* زمان‌بندی + مشخصات */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <InfoCard title="زمان‌بندی" icon={CalendarDays}>
          <dl className="space-y-1.5 text-xs">
            <Row label="تاریخ شروع" value={project.start_date ?? "—"} />
            <Row label="موعد تحویل" value={project.due_date ?? "—"} />
            <Row label="زمان تکمیل" value={project.completed_at ?? "—"} />
            <Row label="ایجاد" value={project.created_at} />
            <Row label="آخرین به‌روزرسانی" value={project.updated_at} />
          </dl>
        </InfoCard>

        <InfoCard title="مشخصات" icon={Building2}>
          <dl className="space-y-1.5 text-xs">
            <Row label="کد پروژه" value={project.code || "—"} />
            <Row label="وضعیت" value={PROJECT_STATUS_LABELS[project.status]} />
            <Row label="اولویت" value={PROJECT_PRIORITY_LABELS[project.priority]} />
            <Row label="مشتری" value={project.customer_name ?? "—"} />
            <Row label="مدیر پروژه" value={project.manager_name ?? "—"} />
          </dl>
        </InfoCard>
      </div>

      {/* دسترسی سریع */}
      <InfoCard title="دسترسی سریع">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/projects/${project.id}/contents`}>
              <Layers className="me-1 h-4 w-4" />
              کانتنت‌ها ({project.contents_count})
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/projects/${project.id}/board`}>
              <ListChecks className="me-1 h-4 w-4" />
              کانبان تسک‌ها
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/projects/${project.id}/members`}>
              <Building2 className="me-1 h-4 w-4" />
              اعضای پروژه
            </Link>
          </Button>
        </div>
      </InfoCard>
    </div>
  );
}

function StatBox({
  label,
  value,
  hint,
  danger,
  progress,
}: {
  label: string;
  value: string;
  hint?: string;
  danger?: boolean;
  progress?: number;
}) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div
        className={cn(
          "mt-1 text-lg font-semibold tabular-nums",
          danger && "text-destructive",
        )}
      >
        {value}
      </div>
      {typeof progress === "number" && (
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full",
              progress >= 100
                ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                : "bg-gradient-to-r from-primary/80 to-primary",
            )}
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
      )}
      {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="text-end">{value}</dd>
    </div>
  );
}