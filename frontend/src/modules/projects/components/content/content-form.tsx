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
  CONTENT_STATUSES,
  type Content,
  type ContentStatus,
} from "../../types/content";
import { CONTENT_STATUS_LABELS } from "../../constants";
import { contentCreateSchema } from "../../schemas/content.schema";
import type {
  ContentCreateParsed,
  ContentUpdateInput,
} from "../../schemas/content.schema";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: Content | null;
  onSubmitCreate: (input: ContentCreateParsed) => void;
  onSubmitUpdate: (input: ContentUpdateInput) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function ContentFormDialog({
  open,
  onOpenChange,
  initial,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
  errorMessage,
  fieldErrors,
}: Props) {
  const isEdit = !!initial;
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<ContentStatus>("planned");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setCode(initial?.code ?? "");
    setStatus(initial?.status ?? "planned");
    setDueDate(initial?.due_date ?? "");
    setDescription(initial?.description ?? "");
    setLocalErrors({});
  }, [open, initial]);

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const handleSubmit = () => {
    setLocalErrors({});
    const parsed = contentCreateSchema.safeParse({
      title: title.trim(),
      code: code.trim() || undefined,
      status,
      due_date: dueDate || undefined,
      description: description.trim() || undefined,
    });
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
          <DialogTitle>{isEdit ? "ویرایش کانتنت" : "کانتنت جدید"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="c-title">عنوان *</Label>
            <Input
              id="c-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="c-code">کد</Label>
              <Input
                id="c-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={32}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="c-status">وضعیت</Label>
              <select
                id="c-status"
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={status}
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
              >
                {CONTENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {CONTENT_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="c-due">موعد تحویل</Label>
            <Input
              id="c-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            {errors.due_date && (
              <p className="text-xs text-destructive">{errors.due_date}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="c-desc">توضیحات</Label>
            <textarea
              id="c-desc"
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
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "ساخت کانتنت"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}