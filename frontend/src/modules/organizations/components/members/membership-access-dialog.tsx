"use client";

import { useMemo, useState } from "react";
import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Skeleton } from "@/shared/ui/skeleton";
import {
  useSaasAccessOptions,
  useSaasMembershipAccess,
  useUpdateSaasMembershipAccess,
} from "../../hooks/use-saas-members";
import type {
  AccessOptions,
  Membership,
  MembershipAccess,
  OrganizationRole,
} from "../../types/saas";

const ROLE_LABELS: Record<OrganizationRole, string> = {
  owner: "مالک",
  admin: "مدیر",
  member: "عضو",
  member_manager: "مدیر اعضا",
  product_manager: "مدیر دسترسی محصول",
  auditor: "ممیز",
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId: string;
  membership: Membership | null;
}

export function MembershipAccessDialog({
  open,
  onOpenChange,
  organizationId,
  membership,
}: Props) {
  const memberId = membership?.id ?? null;
  const optionsQuery = useSaasAccessOptions(open ? organizationId : null);
  const accessQuery = useSaasMembershipAccess(
    open ? organizationId : null,
    open ? memberId : null,
  );
  const updateMutation = useUpdateSaasMembershipAccess();

  const handleSave = (
    role: OrganizationRole,
    overrides: Record<string, boolean>,
  ) => {
    if (!membership) return;
    updateMutation.mutate(
      {
        organizationId,
        membershipId: membership.id,
        input: { role, overrides },
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const error =
    updateMutation.error ?? accessQuery.error ?? optionsQuery.error;
  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : null;
  const isOwner = membership?.role === "owner";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>دسترسی عضویت</DialogTitle>
          <DialogDescription dir="ltr" className="break-all text-start">
            {membership?.user_id}
          </DialogDescription>
        </DialogHeader>

        {isOwner ? (
          <p className="rounded-md border p-3 text-sm text-muted-foreground">
            دسترسی مالک ثابت است و از این پنل قابل تغییر نیست.
          </p>
        ) : optionsQuery.isPending || accessQuery.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : optionsQuery.data &&
          accessQuery.data &&
          membership &&
          !optionsQuery.isError &&
          !accessQuery.isError ? (
          <MembershipAccessEditor
            key={membership.id}
            access={accessQuery.data}
            options={optionsQuery.data}
            isSaving={updateMutation.isPending}
            onSave={handleSave}
          />
        ) : null}

        {errorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={updateMutation.isPending}
          >
            بستن
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MembershipAccessEditor({
  access,
  options,
  isSaving,
  onSave,
}: {
  access: MembershipAccess;
  options: AccessOptions;
  isSaving: boolean;
  onSave: (
    role: OrganizationRole,
    overrides: Record<string, boolean>,
  ) => void;
}) {
  const [role, setRole] = useState(access.role);
  const [overrides, setOverrides] = useState({ ...access.overrides });

  const availableRoles = useMemo(
    () =>
      Object.keys(options.roles).filter(
        (item): item is OrganizationRole =>
          item in ROLE_LABELS &&
          item !== "owner",
      ),
    [options],
  );

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="membership-role" className="text-sm font-medium">
          نقش پایه
        </label>
        <select
          id="membership-role"
          className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          value={role}
          onChange={(event) => setRole(event.target.value as OrganizationRole)}
          disabled={isSaving}
        >
          {availableRoles.map((item) => (
            <option key={item} value={item}>
              {ROLE_LABELS[item]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <div>
          <h3 className="text-sm font-semibold">مجوزهای اختصاصی</h3>
          <p className="text-xs text-muted-foreground">
            «ارث‌بری» از نقش پایه استفاده می‌کند. ارسال این فرم جایگزین کامل
            تنظیمات قبلی می‌شود.
          </p>
        </div>
        <div className="max-h-72 space-y-2 overflow-y-auto rounded-lg border p-3">
          {Object.entries(options.permissions).map(([code, description]) => {
            const value =
              overrides[code] === undefined
                ? "inherit"
                : overrides[code]
                  ? "grant"
                  : "deny";
            const inherited = options.roles[role]?.includes(code) ?? false;
            const effective =
              value === "grant" || (value === "inherit" && inherited);

            return (
              <div
                key={code}
                className="grid gap-2 border-b pb-2 last:border-0 sm:grid-cols-[minmax(0,1fr)_9rem]"
              >
                <div className="min-w-0">
                  <p className="text-sm">{description || code}</p>
                  <p
                    className="break-all text-[11px] text-muted-foreground"
                    dir="ltr"
                  >
                    {code}
                  </p>
                </div>
                <select
                  aria-label={`تنظیم ${description || code}`}
                  className="h-9 rounded-md border bg-background px-2 text-sm"
                  value={value}
                  onChange={(event) => {
                    const next = { ...overrides };
                    if (event.target.value === "inherit") {
                      delete next[code];
                    } else {
                      next[code] = event.target.value === "grant";
                    }
                    setOverrides(next);
                  }}
                  disabled={isSaving}
                >
                  <option value="inherit">
                    ارث‌بری ({inherited ? "مجاز" : "غیرفعال"})
                  </option>
                  <option value="grant">اعطا</option>
                  <option value="deny">لغو</option>
                </select>
                <span className="text-xs text-muted-foreground sm:col-span-2">
                  دسترسی نهایی: {effective ? "مجاز" : "غیرفعال"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex justify-end">
        <Button onClick={() => onSave(role, overrides)} disabled={isSaving}>
          {isSaving ? "در حال ذخیره..." : "ذخیره دسترسی"}
        </Button>
      </div>
    </div>
  );
}
