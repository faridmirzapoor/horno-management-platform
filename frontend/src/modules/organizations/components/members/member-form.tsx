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
import { memberCreateSchema } from "../../schemas/membership.schema";
import type { MemberCreateParsed } from "../../schemas/membership.schema";
import type { OrganizationMembership } from "../../types/membership";
import type { MembershipRoleBrief } from "../../types/membership";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: OrganizationMembership | null;
  availableRoles: MembershipRoleBrief[];
  onSubmitCreate: (input: MemberCreateParsed) => void;
  onSubmitUpdate: (roleIds: number[], status?: "active" | "suspended") => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function MemberFormDialog({
  open,
  onOpenChange,
  initial,
  availableRoles,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
  errorMessage,
  fieldErrors,
}: Props) {
  const isEdit = !!initial;

  // create fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mustChange, setMustChange] = useState(true);

  // edit / shared
  const [roleIds, setRoleIds] = useState<number[]>([]);
  const [status, setStatus] = useState<"active" | "suspended">("active");

  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (isEdit && initial) {
      setRoleIds(initial.roles.map((r) => r.id));
      setStatus(initial.status === "suspended" ? "suspended" : "active");
    } else {
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setUsername("");
      setPassword("");
      setMustChange(true);
      setRoleIds([]);
      setStatus("active");
    }
    setLocalErrors({});
  }, [open, initial, isEdit]);

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const toggleRole = (id: number) => {
    setRoleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = () => {
    setLocalErrors({});
    if (isEdit) {
      onSubmitUpdate(roleIds, status);
      return;
    }
    const parsed = memberCreateSchema.safeParse({
      first_name: firstName.trim(),
      last_name: lastName.trim() || undefined,
      phone: phone.trim(),
      email: email.trim() || undefined,
      username: username.trim() || undefined,
      password: password.trim() || undefined,
      must_change_password: mustChange,
      role_ids: roleIds.length > 0 ? roleIds : undefined,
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
    onSubmitCreate(parsed.data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش عضو" : "افزودن عضو جدید"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {!isEdit && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="m-first">نام *</Label>
                  <Input
                    id="m-first"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                  {errors.first_name && (
                    <p className="text-xs text-destructive">{errors.first_name}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="m-last">نام خانوادگی</Label>
                  <Input
                    id="m-last"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="m-phone">شماره موبایل *</Label>
                <Input
                  id="m-phone"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                {errors.phone && (
                  <p className="text-xs text-destructive">{errors.phone}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="m-username">نام کاربری</Label>
                  <Input
                    id="m-username"
                    dir="ltr"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="خالی = تولید خودکار"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="m-email">ایمیل</Label>
                  <Input
                    id="m-email"
                    dir="ltr"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="m-password">رمز عبور</Label>
                <Input
                  id="m-password"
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
            </>
          )}

          {isEdit && (
            <div className="space-y-1">
              <Label htmlFor="m-status">وضعیت</Label>
              <select
                id="m-status"
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={status}
                onChange={(e) => setStatus(e.target.value as "active" | "suspended")}
              >
                <option value="active">فعال</option>
                <option value="suspended">تعلیق‌شده</option>
              </select>
            </div>
          )}

          <div className="space-y-1">
            <Label>نقش‌ها</Label>
            <div className="max-h-40 overflow-y-auto rounded-md border p-2">
              {availableRoles.length === 0 ? (
                <p className="text-xs text-muted-foreground">نقشی وجود ندارد.</p>
              ) : (
                <ul className="space-y-1">
                  {availableRoles.map((r) => (
                    <li key={r.id}>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={roleIds.includes(r.id)}
                          onChange={() => toggleRole(r.id)}
                        />
                        {r.name}
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || (!isEdit && (!firstName.trim() || !phone.trim()))}
          >
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "افزودن عضو"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}