"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { reminderCreateSchema } from "../schemas/reminder.schema";
import { useReminderPresets } from "../hooks/use-reminders";
import type { Reminder, ReminderTriggerType } from "../types/reminder";

export interface ReminderFormValues {
  target_type: "task" | "project";
  task_id?: number | null;
  project_id?: number | null;
  recipient_id?: number | null;
  trigger_type?: ReminderTriggerType;
  offset_minutes?: number | null;
  remind_at?: string | null;
  title?: string;
  message?: string;
}

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** اگر مقدار داشته باشد، ویرایش؛ وگرنه ساخت */
  initial: Reminder | null;
  /** در حالت ساخت، target_type و id اجباری */
  defaultTarget?: {
    type: "task" | "project";
    id: number;
    label?: string;
  } | null;
  onSubmitCreate: (input: ReminderFormValues) => void;
  onSubmitUpdate: (input: Partial<ReminderFormValues>) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

const TRIGGER_OPTIONS: { value: ReminderTriggerType; label: string }[] = [
  { value: "before_deadline", label: "قبل از ددلاین" },
  { value: "at_deadline", label: "دقیقاً در زمان ددلاین" },
  { value: "after_deadline", label: "بعد از ددلاین" },
  { value: "custom_datetime", label: "تاریخ و ساعت دلخواه" },
];

export function ReminderFormDialog({
  open,
  onOpenChange,
  initial,
  defaultTarget,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
  errorMessage,
}: Props) {
  const isEdit = !!initial;
  const presetsQuery = useReminderPresets();

  const [triggerType, setTriggerType] = useState<ReminderTriggerType>(
    "before_deadline",
  );
  const [offsetMinutes, setOffsetMinutes] = useState<number | "">(60);
  const [remindAt, setRemindAt] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [presetKey, setPresetKey] = useState<string>("");
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTriggerType(initial.trigger_type);
      setOffsetMinutes(initial.offset_minutes ?? "");
      setRemindAt(initial.remind_at ? initial.remind_at.slice(0, 16) : "");
      setTitle(initial.title);
      setMessage(initial.message);
    } else {
      setTriggerType("before_deadline");
      setOffsetMinutes(60);
      setRemindAt("");
      setTitle("");
      setMessage("");
    }
    setPresetKey("");
    setLocalErrors({});
  }, [open, initial]);

  const presets = presetsQuery.data?.presets ?? [];

  const applyPreset = (key: string) => {
    setPresetKey(key);
    const p = presets.find((p) => p.key === key);
    if (!p) return;
    setTriggerType(p.trigger_type);
    if (p.offset_minutes != null) setOffsetMinutes(p.offset_minutes);
  };

  const handleSubmit = () => {
    setLocalErrors({});

    const targetType = initial?.target_type ?? defaultTarget?.type ?? "task";
    const taskId = initial?.task_id ?? (defaultTarget?.type === "task" ? defaultTarget.id : null);
    const projectId =
      initial?.project_id ??
      (defaultTarget?.type === "project" ? defaultTarget.id : null);

    const payload: ReminderFormValues = {
      target_type: targetType,
      task_id: taskId,
      project_id: projectId,
      trigger_type: triggerType,
      offset_minutes:
        triggerType === "custom_datetime"
          ? null
          : typeof offsetMinutes === "number"
            ? offsetMinutes
            : null,
      remind_at:
        triggerType === "custom_datetime" && remindAt
          ? remindAt
          : null,
      title: title.trim() || undefined,
      message: message.trim() || undefined,
    };

    // اعتبارسنجی ساده
    if (triggerType === "custom_datetime" && !remindAt) {
      setLocalErrors({ remind_at: "تاریخ و ساعت دلخواه الزامی است." });
      return;
    }
    if (triggerType !== "custom_datetime" && (offsetMinutes === "" || offsetMinutes < 0)) {
      setLocalErrors({ offset_minutes: "فاصلهٔ زمانی معتبر نیست." });
      return;
    }

    const parsed = reminderCreateSchema.safeParse(payload);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0];
        if (typeof k === "string" && !map[k]) map[k] = issue.message;
      }
      setLocalErrors(map);
      return;
    }

    if (isEdit) {
      onSubmitUpdate({
        trigger_type: triggerType,
        offset_minutes:
          triggerType === "custom_datetime"
            ? null
            : typeof offsetMinutes === "number"
              ? offsetMinutes
              : null,
        remind_at:
          triggerType === "custom_datetime" && remindAt ? remindAt : null,
        title: title.trim() || undefined,
        message: message.trim() || undefined,
      });
    } else {
      onSubmitCreate(payload);
    }
  };

  const targetLabel =
    initial?.task_title ||
    initial?.project_name ||
    defaultTarget?.label ||
    (isEdit ? "" : "این مورد");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "ویرایش یادآور" : "تنظیم یادآور ددلاین"}
          </DialogTitle>
          <DialogDescription>
            {targetLabel ? `برای: ${targetLabel}` : "یادآوری برای این مورد"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* preset */}
          {!isEdit && presets.length > 0 && (
            <div className="space-y-1">
              <Label>حالت آماده</Label>
              <Select value={presetKey} onValueChange={applyPreset}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب یک حالت آماده (اختیاری)" />
                </SelectTrigger>
                <SelectContent>
                  {presets.map((p) => (
                    <SelectItem key={p.key} value={p.key}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* trigger type */}
          <div className="space-y-1">
            <Label>حالت یادآوری</Label>
            <Select
              value={triggerType}
              onValueChange={(v) => setTriggerType(v as ReminderTriggerType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRIGGER_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* offset or custom datetime */}
          {triggerType !== "custom_datetime" ? (
            <div className="space-y-1">
              <Label htmlFor="rm-offset">
                فاصله (دقیقه) — {typeof offsetMinutes === "number" ? `${offsetMinutes} دقیقه` : "—"}
              </Label>
              <Input
                id="rm-offset"
                type="number"
                min={0}
                max={525600}
                value={offsetMinutes}
                onChange={(e) =>
                  setOffsetMinutes(e.target.value ? Number(e.target.value) : "")
                }
              />
              {localErrors.offset_minutes && (
                <p className="text-xs text-destructive">
                  {localErrors.offset_minutes}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                مثلاً ۶۰ = یک ساعت قبل، ۱۴۴۰ = یک روز قبل
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <Label htmlFor="rm-at">تاریخ و ساعت</Label>
              <Input
                id="rm-at"
                type="datetime-local"
                value={remindAt}
                onChange={(e) => setRemindAt(e.target.value)}
              />
              {localErrors.remind_at && (
                <p className="text-xs text-destructive">{localErrors.remind_at}</p>
              )}
            </div>
          )}

          {/* title + message */}
          <div className="space-y-1">
            <Label htmlFor="rm-title">عنوان (اختیاری)</Label>
            <Input
              id="rm-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={250}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="rm-msg">متن یادآور (اختیاری)</Label>
            <textarea
              id="rm-msg"
              className="min-h-16 w-full rounded-lg border bg-background p-2 text-sm"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {errorMessage && (
            <p className="text-sm text-destructive">{errorMessage}</p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            انصراف
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره" : "ساخت یادآور"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}