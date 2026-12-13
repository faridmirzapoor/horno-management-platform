"use client";

import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { CONTENT_STATUS_LABELS } from "../../constants";
import type { Content } from "../../types/content";
import { ChevronDown, ChevronLeft, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { ContentStatusBadge } from "./content-status-badge";

interface Props {
  content: Content;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ContentRow({
  content,
  expanded,
  onToggle,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="rounded-md border">
      <div className="flex flex-wrap items-center gap-3 p-3">
        <button
          onClick={onToggle}
          className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted"
          aria-label={expanded ? "بستن تسک‌ها" : "نمایش تسک‌ها"}
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium">{content.title}</span>
            {content.code && (
              <span className="rounded border px-1.5 py-0.5 text-xs text-muted-foreground">
                {content.code}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <ContentStatusBadge status={content.status} />
            {content.due_date && <span>موعد: {content.due_date}</span>}
            <span>
              تسک: {content.completed_tasks}/{content.total_tasks}
              {content.overdue_tasks > 0 && (
                <span className="ms-1 text-destructive">
                  ({content.overdue_tasks} سررسید)
                </span>
              )}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full bg-primary",
                  content.progress_percent >= 100 && "bg-emerald-500",
                )}
                style={{ width: `${Math.min(100, content.progress_percent)}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-muted-foreground">
              {content.progress_percent.toFixed(0)}%
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Can anyOf={[PERMS.contentWrite, PERMS.contentCreate]}>
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              aria-label="ویرایش"
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </Can>
          <Can code={PERMS.contentDelete}>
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
    </div>
  );
}
