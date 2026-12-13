"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import {
  TASK_PRIORITIES,
  type Task,
  type TaskPriority,
} from "../../types/task";
import { TASK_PRIORITY_LABELS } from "../../constants";
import { taskCreateSchema } from "../../schemas/task.schema";
import type { TaskCreateParsed, TaskUpdateInput } from "../../schemas/task.schema";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: Task | null;
  /** اعضای پروژه برای انتخاب مسئول (اختیاری) */
  assignees: { membership_id: number; full_name: string; username: string }[];
  onSubmitCreate: (input: TaskCreateParsed) => void;
  onSubmitUpdate: (input: TaskUpdateInput) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function TaskFormDialog({
  open,
  onOpenChange,
  initial,
  assignees,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
  errorMessage,
  fieldErrors,
}: Props) {
  const isEdit = !!initial;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assigneeId, setAssigneeId] = useState<number | "">("");
  const [dueDate, setDueDate] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | "">("");
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setDescription(initial?.description ?? "");
    setPriority(initial?.priority ?? "medium");
    setAssigneeId(initial?.assignee_id ?? "");
    setDueDate(initial?.due_date ?? "");
    setEstimatedMinutes(initial?.estimated_minutes ?? "");
    setLocalErrors({});
  }, [open, initial]);

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const handleSubmit = () => {
    setLocalErrors({});
    const raw = {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      assignee_id: typeof assigneeId === "number" ? assigneeId : null,
      due_date: dueDate || undefined,
      estimated_minutes:
        typeof estimatedMinutes === "number" ? estimatedMinutes : undefined,
    };
    const parsed = taskCreateSchema.safeParse(raw);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0];
        if (typeof k === "string" && !map[k]) map[k] = issue.message;
      }
      setLocalErrors(map);
      return;
    }
    if (isEdit) onSubmitUpdate(parsed.data);
    else onSubmitCreate(parsed.data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش تسک" : "تسک جدید"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="t-title">عنوان *</Label>
            <Input
              id="t-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={250}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="t-priority">اولویت</Label>
              <select
                id="t-priority"
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {TASK_PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="t-assignee">مسئول</Label>
              <select
                id="t-assignee"
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={assigneeId}
                onChange={(e) =>
                  setAssigneeId(e.target.value ? Number(e.target.value) : "")
                }
              >
                <option value="">— بدون مسئول —</option>
                {assignees.map((a) => (
                  <option key={a.membership_id} value={a.membership_id}>
                    {a.full_name || a.username}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="t-due">موعد تحویل</Label>
              <Input
                id="t-due"
                type="datetime-local"
                value={dueDate ? dueDate.slice(0, 16) : ""}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="t-est">زمان تخمینی (دقیقه)</Label>
              <Input
                id="t-est"
                type="number"
                min={1}
                value={estimatedMinutes}
                onChange={(e) =>
                  setEstimatedMinutes(e.target.value ? Number(e.target.value) : "")
                }
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="t-desc">توضیحات</Label>
            <textarea
              id="t-desc"
              className="min-h-20 w-full rounded-md border bg-background p-2 text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !title.trim()}>
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "ساخت تسک"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}