"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/cn";
import type { Reminder } from "../types/reminder";
import { Pencil, Trash2, XCircle } from "lucide-react";

const TRIGGER_LABELS: Record<string, string> = {
  before_deadline: "قبل از ددلاین",
  at_deadline: "در زمان ددلاین",
  after_deadline: "بعد از ددلاین",
  custom_datetime: "زمان دلخواه",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  sent: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-muted text-muted-foreground ring-border",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار",
  sent: "ارسال‌شده",
  cancelled: "لغوشده",
};

interface Props {
  items: Reminder[];
  isLoading: boolean;
  onEdit: (r: Reminder) => void;
  onCancel: (r: Reminder) => void;
  onDelete: (r: Reminder) => void;
}

export function ReminderTable({
  items,
  isLoading,
  onEdit,
  onCancel,
  onDelete,
}: Props) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-16 text-center">
        <p className="text-sm text-muted-foreground">یادآوری تنظیم نشده است.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
            <th className="px-3 py-2 text-start font-medium">هدف</th>
            <th className="px-3 py-2 text-start font-medium">حالت</th>
            <th className="px-3 py-2 text-start font-medium">زمان</th>
            <th className="px-3 py-2 text-start font-medium">وضعیت</th>
            <th className="w-[120px] px-3 py-2 text-end font-medium">عملیات</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr
              key={r.id}
              className="border-b last:border-0 hover:bg-muted/30"
            >
              <td className="px-3 py-2">
                <div className="min-w-0">
                  <div className="truncate font-medium">
                    {r.task_title || r.project_name || "—"}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {r.target_type === "task" ? "تسک" : "پروژه"}
                    {r.task_code ? ` • ${r.task_code}` : ""}
                  </div>
                </div>
              </td>
              <td className="px-3 py-2 text-xs text-muted-foreground">
                {TRIGGER_LABELS[r.trigger_type] ?? r.trigger_type}
                {r.offset_minutes != null && r.trigger_type !== "custom_datetime" && (
                  <span className="ms-1">({r.offset_minutes} دقیقه)</span>
                )}
              </td>
              <td className="px-3 py-2 text-xs">
                {r.remind_at
                  ? new Date(r.remind_at).toLocaleString("fa-IR")
                  : "—"}
              </td>
              <td className="px-3 py-2">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1",
                    STATUS_STYLES[r.status],
                  )}
                >
                  {STATUS_LABELS[r.status] ?? r.status}
                </span>
              </td>
              <td className="px-3 py-2 text-end">
                <div className="flex items-center justify-end gap-1">
                  {r.status === "pending" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onCancel(r)}
                      aria-label="لغو"
                      title="لغو"
                    >
                      <XCircle className="h-3.5 w-3.5 text-amber-600" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onEdit(r)}
                    aria-label="ویرایش"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => onDelete(r)}
                    aria-label="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}