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
import type { Customer } from "../../types/customer";
import type { CustomerPortalParsed } from "../../schemas/customer.schema";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  customer: Customer | null;
  onEnable: (input: CustomerPortalParsed) => void;
  onDisable: () => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export function PortalAccessDialog({
  open,
  onOpenChange,
  customer,
  onEnable,
  onDisable,
  isSubmitting,
  errorMessage,
}: Props) {
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mustChange, setMustChange] = useState(true);

  useEffect(() => {
    if (!open || !customer) return;
    setPhone(customer.phone ?? "");
    setUsername(customer.portal_username ?? "");
    setPassword("");
    setMustChange(true);
  }, [open, customer]);

  if (!customer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>دسترسی پورتال — {customer.name}</DialogTitle>
          <DialogDescription>
            {customer.portal_enabled
              ? "دسترسی پورتال این مشتری فعال است."
              : "برای فعال‌سازی، اطلاعات حساب کاربری مشتری را تنظیم کنید."}
          </DialogDescription>
        </DialogHeader>

        {customer.portal_enabled ? (
          <div className="space-y-3">
            <p className="text-sm">
              نام کاربری:{" "}
              <span className="font-mono">{customer.portal_username ?? "—"}</span>
            </p>
            <Button
              variant="destructive"
              onClick={onDisable}
              disabled={isSubmitting}
            >
              {isSubmitting ? "در حال غیرفعال‌سازی..." : "غیرفعال‌سازی پورتال"}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="portal-phone">شماره موبایل</Label>
              <Input
                id="portal-phone"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="portal-username">نام کاربری</Label>
              <Input
                id="portal-username"
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="خالی = تولید خودکار"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="portal-password">رمز عبور</Label>
              <Input
                id="portal-password"
                dir="ltr"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="خالی = تعیین توسط سیستم"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={mustChange}
                onChange={(e) => setMustChange(e.target.checked)}
              />
              کاربر باید در اولین ورود رمز را تغییر دهد
            </label>
          </div>
        )}

        {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            بستن
          </Button>
          {!customer.portal_enabled && (
            <Button
              onClick={() =>
                onEnable({
                  phone: phone.trim() || undefined,
                  username: username.trim() || undefined,
                  password: password.trim() || undefined,
                  must_change_password: mustChange,
                })
              }
              disabled={isSubmitting}
            >
              {isSubmitting ? "در حال فعال‌سازی..." : "فعال‌سازی پورتال"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}