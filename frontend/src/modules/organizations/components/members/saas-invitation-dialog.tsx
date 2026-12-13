"use client";

import { useState } from "react";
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
import type {
  CreateInvitationInput,
} from "../../api/saas-members.api";
import type { InvitationCreated } from "../../types/saas";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: CreateInvitationInput) => void;
  isSubmitting: boolean;
  errorMessage?: string | null;
  result: InvitationCreated | null;
}

export function SaasInvitationDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
  errorMessage,
  result,
}: Props) {
  const [delivery, setDelivery] = useState<"link" | "email">("link");
  const [email, setEmail] = useState("");

  const handleSubmit = () => {
    if (delivery === "email" && !email.trim()) return;
    onSubmit(
      delivery === "email"
        ? { delivery, email: email.trim() }
        : { delivery },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>دعوت عضو</DialogTitle>
          <DialogDescription>
            دعوت فقط دسترسی عضویت ایجاد می‌کند؛ نقش‌ها و دسترسی‌ها را جداگانه
            تنظیم کنید.
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="space-y-3">
            <p className="text-sm">
              دعوت ثبت شد؛ وضعیت ارسال:{" "}
              <span className="font-medium">
                {result.delivery_status === "queued" ? "در صف ارسال" : "لینک"}
              </span>
            </p>
            {result.invitation_url && (
              <div className="space-y-1">
                <Label htmlFor="invitation-link">لینک یک‌بارمصرف دعوت</Label>
                <Input
                  id="invitation-link"
                  value={result.invitation_url}
                  readOnly
                  dir="ltr"
                  onFocus={(event) => event.currentTarget.select()}
                />
                <p className="text-xs text-muted-foreground">
                  این لینک را امن برای مخاطب ارسال کنید. پس از بستن این پنجره،
                  لینک محرمانه دوباره نمایش داده نمی‌شود.
                </p>
              </div>
            )}
            {result.delivery_status === "manual" &&
              !result.invitation_url && (
                <p role="alert" className="text-sm text-destructive">
                  سرور لینک دعوت را برنگرداند؛ دعوت ساخته شده اما لینک قابل
                  اشتراک‌گذاری در دسترس نیست. از ایجاد دعوت تکراری خودداری و با
                  مدیر سامانه تماس بگیرید.
                </p>
              )}
            {result.delivery_status === "queued" && (
              <p className="text-xs text-muted-foreground">
                ثبت در صف، تحویل ایمیل به صندوق مخاطب را تضمین نمی‌کند.
              </p>
            )}
            <DialogFooter>
              <Button onClick={() => onOpenChange(false)}>پایان</Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="invite-delivery">روش دعوت</Label>
                <select
                  id="invite-delivery"
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  value={delivery}
                  onChange={(event) =>
                    setDelivery(event.target.value as "link" | "email")
                  }
                  disabled={isSubmitting}
                >
                  <option value="link">ساخت لینک دعوت</option>
                  <option value="email">ارسال ایمیل دعوت</option>
                </select>
              </div>
              {delivery === "email" && (
                <div className="space-y-1">
                  <Label htmlFor="invite-email">ایمیل مخاطب</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              )}
              {errorMessage && (
                <p role="alert" className="text-sm text-destructive">
                  {errorMessage}
                </p>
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
              <Button
                onClick={handleSubmit}
                disabled={
                  isSubmitting ||
                  (delivery === "email" &&
                    (!email.trim() ||
                      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())))
                }
              >
                {isSubmitting ? "در حال ایجاد دعوت..." : "ایجاد دعوت"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
