"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";
import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { MemberStatusBadge } from "./member-status-badge";
import type { OrganizationMembership } from "../../types/membership";
import { KeyRound, Pencil, Trash2, Crown } from "lucide-react";

interface Props {
  members: OrganizationMembership[];
  onEdit: (m: OrganizationMembership) => void;
  onResetPassword: (m: OrganizationMembership) => void;
  onRemove: (m: OrganizationMembership) => void;
}

export function MemberTable({
  members,
  onEdit,
  onResetPassword,
  onRemove,
}: Props) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-[280px]">عضو</TableHead>
            <TableHead className="w-[200px]">تماس</TableHead>
            <TableHead>نقش‌ها</TableHead>
            <TableHead className="w-[120px]">وضعیت</TableHead>
            <TableHead className="w-[120px] text-end">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => (
            <TableRow key={m.id} className="group">
              {/* عضو */}
              <TableCell>
                <div className="flex items-center gap-2.5">
                  {/* آواتار */}
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-bold text-primary">
                    {(m.user.full_name || m.user.username).charAt(0)}
                  </div>

                  {/* نام + username + بج مالک */}
                  <div className="min-w-0 flex-1">
                    {/* ردیف اول: نام + بج مالک */}
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold leading-tight">
                        {m.user.full_name || "—"}
                      </span>
                      {m.is_owner && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 ring-1 ring-amber-200">
                          <Crown className="h-2.5 w-2.5" />
                          مالک
                        </span>
                      )}
                    </div>

                    {/* ردیف دوم: username به‌صورت chip */}
                    <div className="mt-1 flex items-center gap-1">
                      <span
                        className="inline-flex max-w-[140px] items-center gap-0.5 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                        dir="ltr"
                      >
                        <span className="truncate">@{m.user.username}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </TableCell>

              {/* تماس */}
              <TableCell className="text-xs text-muted-foreground">
                <div className="flex flex-col gap-0.5">
                  {m.user.phone && (
                    <span className="truncate" dir="ltr">
                      {m.user.phone}
                    </span>
                  )}
                  {m.user.email && (
                    <span className="truncate" dir="ltr">
                      {m.user.email}
                    </span>
                  )}
                  {!m.user.phone && !m.user.email && <span>—</span>}
                </div>
              </TableCell>

              {/* نقش‌ها */}
              <TableCell>
                {m.roles.length === 0 ? (
                  <span className="text-xs text-muted-foreground">—</span>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {m.roles.map((r) => (
                      <span
                        key={r.id}
                        className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground ring-1 ring-border"
                      >
                        {r.name}
                      </span>
                    ))}
                  </div>
                )}
              </TableCell>

              {/* وضعیت */}
              <TableCell>
                <MemberStatusBadge status={m.status} />
              </TableCell>

              {/* عملیات */}
              <TableCell className="text-end">
                <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <Can
                    anyOf={[
                      PERMS.memberCreate,
                      PERMS.memberUpdate,
                      PERMS.memberDelete,
                    ]}
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onResetPassword(m)}
                      aria-label="تنظیم رمز"
                      title="تنظیم رمز"
                    >
                      <KeyRound className="h-4 w-4" />
                    </Button>
                  </Can>
                  <Can code={PERMS.memberUpdate}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onEdit(m)}
                      aria-label="ویرایش"
                      disabled={m.is_owner}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Can>
                  <Can code={PERMS.memberDelete}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => onRemove(m)}
                      aria-label="حذف"
                      disabled={m.is_owner}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Can>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
