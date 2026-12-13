"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";
import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { ProjectStatusBadge } from "./project-status-badge";
import { ProjectPriorityBadge } from "./project-priority-badge";
import type { Project } from "../../types/project";
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/shared/lib/cn";

interface Props {
  projects: Project[];
  onEdit: (p: Project) => void;
  onDelete: (p: Project) => void;
}

export function ProjectTable({ projects, onEdit, onDelete }: Props) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>پروژه</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead>اولویت</TableHead>
            <TableHead>مدیر</TableHead>
            <TableHead>پیشرفت</TableHead>
            <TableHead>تسک‌ها</TableHead>
            <TableHead className="text-end">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((p) => (
            <TableRow key={p.id} className="group">
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-bold text-primary">
                    {p.name
                      .split(" ")
                      .map((w) => w.charAt(0))
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <Link
                    href={`/dashboard/projects/${p.id}`}
                    className="min-w-0"
                  >
                    <div className="truncate font-medium group-hover:text-primary group-hover:underline">
                      {p.name}
                    </div>
                    {p.code && (
                      <div className="font-mono text-[10px] text-muted-foreground">
                        {p.code}
                      </div>
                    )}
                  </Link>
                </div>
              </TableCell>
              <TableCell>
                <ProjectStatusBadge status={p.status} />
              </TableCell>
              <TableCell>
                <ProjectPriorityBadge priority={p.priority} />
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {p.manager_name ?? "—"}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        p.progress_percent >= 100
                          ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                          : "bg-gradient-to-r from-primary/70 to-primary",
                      )}
                      style={{ width: `${Math.min(100, p.progress_percent)}%` }}
                    />
                  </div>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {p.progress_percent.toFixed(0)}%
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {p.completed_tasks}/{p.total_tasks}
                  </span>
                  {p.overdue_tasks > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700 ring-1 ring-red-200">
                      <span className="h-1 w-1 rounded-full bg-red-500" />
                      {p.overdue_tasks} سررسید
                    </span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-end">
                <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <Can code={PERMS.projectWrite}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onEdit(p)}
                      aria-label="ویرایش"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Can>
                  <Can code={PERMS.projectDelete}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => onDelete(p)}
                      aria-label="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Can>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}