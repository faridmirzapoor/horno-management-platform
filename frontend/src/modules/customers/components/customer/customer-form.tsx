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
  customerCreateSchema,
  type CustomerCreateParsed,
  type CustomerUpdateInput,
} from "../../schemas/customer.schema";
import type { Customer } from "../../types/customer";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: Customer | null;
  onSubmitCreate: (input: CustomerCreateParsed) => void;
  onSubmitUpdate: (input: CustomerUpdateInput & { is_active?: boolean }) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function CustomerFormDialog({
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
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setCode(initial?.code ?? "");
    setCompanyName(initial?.company_name ?? "");
    setPhone(initial?.phone ?? "");
    setEmail(initial?.email ?? "");
    setNotes(initial?.notes ?? "");
    setIsActive(initial?.is_active ?? true);
    setLocalErrors({});
  }, [open, initial]);

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const handleSubmit = () => {
    setLocalErrors({});
    const parsed = customerCreateSchema.safeParse({
      name: name.trim(),
      code: code.trim() || undefined,
      company_name: companyName.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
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
    if (isEdit) {
      onSubmitUpdate({ ...parsed.data, is_active: isActive });
    } else {
      onSubmitCreate(parsed.data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش مشتری" : "مشتری جدید"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="cu-name">نام *</Label>
            <Input
              id="cu-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={150}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="cu-code">کد</Label>
              <Input
                id="cu-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={50}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cu-company">شرکت / برند</Label>
              <Input
                id="cu-company"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                maxLength={150}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="cu-phone">شماره تماس</Label>
              <Input
                id="cu-phone"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cu-email">ایمیل</Label>
              <Input
                id="cu-email"
                dir="ltr"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="cu-notes">توضیحات</Label>
            <textarea
              id="cu-notes"
              className="min-h-16 w-full rounded-md border bg-background p-2 text-sm"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {isEdit && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              فعال
            </label>
          )}

          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !name.trim()}>
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "ساخت مشتری"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}