"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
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
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  type Project,
  type ProjectPriority,
  type ProjectStatus,
} from "../../types/project";
import {
  PROJECT_PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
} from "../../constants";
import { projectCreateSchema } from "../../schemas/project.schema";
import { CustomerPicker } from "./pickers/customer-picker";
import { ManagerPicker } from "./pickers/manager-picker";
import { MemberMultiPicker } from "./pickers/member-multi-picker";

interface FormValues {
  name: string;
  code: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  customer_id: number | null;
  manager_id: number | null;
  start_date: string;
  due_date: string;
  member_ids: number[];
}

function emptyValues(): FormValues {
  return {
    name: "",
    code: "",
    description: "",
    status: "planning",
    priority: "medium",
    customer_id: null,
    manager_id: null,
    start_date: "",
    due_date: "",
    member_ids: [],
  };
}

function fromProject(p: Project): FormValues {
  return {
    name: p.name,
    code: p.code,
    description: p.description,
    status: p.status,
    priority: p.priority,
    customer_id: p.customer_id,
    manager_id: p.manager_id,
    start_date: p.start_date ?? "",
    due_date: p.due_date ?? "",
    member_ids: [], // در ویرایش استفاده نمی‌شود
  };
}

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** null → ساخت، مقدار → ویرایش */
  initial: Project | null;
  onSubmitCreate: (values: z.output<typeof projectCreateSchema>) => void;
  onSubmitUpdate: (values: Partial<z.output<typeof projectCreateSchema>>) => void;
  isSubmitting?: boolean;
  /** خطای سطح فرم (از سرور) */
  errorMessage?: string | null;
  /** خطاهای فیلد از سرور ({field: message}) */
  fieldErrors?: Record<string, string>;
}

export function ProjectFormDialog({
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
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  // با باز شدن دیالوگ یا تغییر initial، فرم را reset کن
  useEffect(() => {
    if (!open) return;
    setValues(initial ? fromProject(initial) : emptyValues());
    setLocalErrors({});
  }, [open, initial]);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
  };

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const handleSubmit = () => {
    setLocalErrors({});

    // اعتبارسنجی سمت کلاینت با zod
    // در ویرایش، member_ids را نمی‌فرستیم
    const raw = {
      name: values.name.trim(),
      code: values.code.trim() || undefined,
      description: values.description.trim() || undefined,
      status: values.status,
      priority: values.priority,
      customer_id: values.customer_id,
      manager_id: values.manager_id,
      start_date: values.start_date || undefined,
      due_date: values.due_date || undefined,
      member_ids: isEdit ? undefined : values.member_ids,
    };

    const parsed = projectCreateSchema.safeParse(raw);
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
      // در ویرایش member_ids را حذف می‌کنیم (endpoint پشتیبانی نمی‌کند)
      const { member_ids: _omit, ...rest } = parsed.data;
      onSubmitUpdate(rest);
    } else {
      onSubmitCreate(parsed.data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش پروژه" : "پروژه جدید"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* نام */}
          <div className="space-y-1">
            <Label htmlFor="p-name">نام پروژه *</Label>
            <Input
              id="p-name"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={200}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          {/* کد + وضعیت + اولویت */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="p-code">کد</Label>
              <Input
                id="p-code"
                value={values.code}
                onChange={(e) => set("code", e.target.value)}
                maxLength={32}
                placeholder="مثلاً PRJ-001"
              />
              {errors.code && <p className="text-xs text-destructive">{errors.code}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="p-status">وضعیت</Label>
              <select
                id="p-status"
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={values.status}
                onChange={(e) => set("status", e.target.value as ProjectStatus)}
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {PROJECT_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="p-priority">اولویت</Label>
              <select
                id="p-priority"
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={values.priority}
                onChange={(e) => set("priority", e.target.value as ProjectPriority)}
              >
                {PROJECT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PROJECT_PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* مشتری + مدیر */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <CustomerPicker
              value={values.customer_id}
              onChange={(v) => set("customer_id", v)}
              disabled={isSubmitting}
            />
            <ManagerPicker
              value={values.manager_id}
              onChange={(v) => set("manager_id", v)}
              disabled={isSubmitting}
            />
          </div>

          {/* تاریخ‌ها */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="p-start">تاریخ شروع</Label>
              <Input
                id="p-start"
                type="date"
                value={values.start_date}
                onChange={(e) => set("start_date", e.target.value)}
              />
              {errors.start_date && (
                <p className="text-xs text-destructive">{errors.start_date}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="p-due">موعد تحویل</Label>
              <Input
                id="p-due"
                type="date"
                value={values.due_date}
                onChange={(e) => set("due_date", e.target.value)}
              />
              {errors.due_date && (
                <p className="text-xs text-destructive">{errors.due_date}</p>
              )}
            </div>
          </div>

          {/* توضیحات */}
          <div className="space-y-1">
            <Label htmlFor="p-desc">توضیحات</Label>
            <textarea
              id="p-desc"
              className="min-h-20 w-full rounded-md border bg-background p-2 text-sm"
              value={values.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>

          {/* اعضا — فقط در ساخت */}
          {!isEdit && (
            <MemberMultiPicker
              value={values.member_ids}
              onChange={(v) => set("member_ids", v)}
              disabled={isSubmitting}
            />
          )}

          {isEdit && (
            <p className="text-xs text-muted-foreground">
              برای مدیریت اعضای پروژه از صفحهٔ خود پروژه استفاده کنید.
            </p>
          )}

          {errorMessage && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-sm text-destructive">
              {errorMessage}
            </div>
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
          <Button onClick={handleSubmit} disabled={isSubmitting || !values.name.trim()}>
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "ساخت پروژه"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}