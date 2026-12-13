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
import type { Role } from "../../types/role";
import { Pencil, Trash2 } from "lucide-react";
import { RoleStatusBadge } from "./role-status-badge";

interface Props {
  roles: Role[];
  onEdit: (r: Role) => void;
  onDelete: (r: Role) => void;
}

export function RoleTable({ roles, onEdit, onDelete }: Props) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead>slug</TableHead>
            <TableHead>توضیحات</TableHead>
            <TableHead>مجوزها</TableHead>
            <TableHead>اعضا</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead className="text-end">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.map((r) => (
            <TableRow key={r.id}>
              <TableCell>
                <div className="font-medium">
                  {r.name}
                  {r.is_system && (
                    <span className="ms-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-700">
                      سیستمی
                    </span>
                  )}
                </div>
              </TableCell>
              <TableCell
                className="font-mono text-xs text-muted-foreground"
                dir="ltr"
              >
                {r.slug}
              </TableCell>
              <TableCell className="max-w-xs truncate text-xs text-muted-foreground">
                {r.description || "—"}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {r.permission_codes.length} مجوز
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {r.member_count}
              </TableCell>
              <TableCell>
                <RoleStatusBadge isActive={r.is_active} />
              </TableCell>
              <TableCell className="text-end">
                <div className="flex items-center justify-end gap-1">
                  <Can code={PERMS.roleUpdate}>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(r)}
                      aria-label="ویرایش"
                      disabled={r.is_system}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Can>
                  <Can code={PERMS.roleDelete}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => onDelete(r)}
                      aria-label="حذف"
                      disabled={r.is_system}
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
