"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { resetPasswordSchema } from "../../schemas/membership.schema";
import type { OrganizationMembership } from "../../types/membership";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  member: OrganizationMembership | null;
  onSubmit: (password: string, mustChange: boolean) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function ResetPasswordDialog({
  open,
  onOpenChange,
  member,
  onSubmit,
  isSubmitting,
  errorMessage,
  fieldErrors,
}: Props) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [mustChange, setMustChange] = useState(true);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setPassword("");
      setConfirm("");
      setMustChange(true);
      setLocalErrors({});
    }
  }, [open]);

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const handleSubmit = () => {
    setLocalErrors({});
    const parsed = resetPasswordSchema.safeParse({
      new_password: password,
      new_password_confirm: confirm,
      must_change_password: mustChange,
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
    onSubmit(parsed.data.new_password, parsed.data.must_change_password ?? true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            تنظیم رمز برای {member?.user.full_name || member?.user.username}
          </DialogTitle>
          <DialogDescription>
            رمز جدید برای عضو تنظیم می‌شود. او با این رمز وارد خواهد شد.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="rp-pass">رمز جدید</Label>
            <Input
              id="rp-pass"
              dir="ltr"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.new_password && (
              <p className="text-xs text-destructive">{errors.new_password}</p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="rp-confirm">تکرار رمز</Label>
            <Input
              id="rp-confirm"
              dir="ltr"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {errors.new_password_confirm && (
              <p className="text-xs text-destructive">
                {errors.new_password_confirm}
              </p>
            )}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={mustChange}
              onChange={(e) => setMustChange(e.target.checked)}
            />
            کاربر باید در اولین ورود رمز را تغییر دهد
          </label>
          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !password || !confirm}
          >
            {isSubmitting ? "در حال ذخیره..." : "تنظیم رمز"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}