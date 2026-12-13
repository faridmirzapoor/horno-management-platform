"use client";

import Link from "next/link";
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
import { CustomerStatusBadge } from "./customer-status-badge";
import { CustomerPortalBadge } from "./customer-portal-badge";
import type { Customer } from "../../types/customer";
import { Pencil, Trash2, KeyRound } from "lucide-react";

interface Props {
  customers: Customer[];
  onEdit: (c: Customer) => void;
  onDelete: (c: Customer) => void;
  onPortal: (c: Customer) => void;
}

export function CustomerTable({
  customers,
  onEdit,
  onDelete,
  onPortal,
}: Props) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>نام</TableHead>
            <TableHead>کد</TableHead>
            <TableHead>شرکت</TableHead>
            <TableHead>تماس</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead>پورتال</TableHead>
            <TableHead className="text-end">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((c) => (
            <TableRow key={c.id} className="group">
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-bold text-primary">
                    {c.name
                      .split(" ")
                      .map((w) => w.charAt(0))
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "؟"}
                  </div>
                  <Link
                    href={`/dashboard/customers/${c.id}`}
                    className="min-w-0"
                  >
                    <div className="truncate font-medium group-hover:text-primary group-hover:underline">
                      {c.name}
                    </div>
                  </Link>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {c.code || "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {c.company_name || "—"}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {c.phone && <div dir="ltr">{c.phone}</div>}
                {c.email && <div dir="ltr">{c.email}</div>}
                {!c.phone && !c.email && "—"}
              </TableCell>
              <TableCell>
                <CustomerStatusBadge isActive={c.is_active} />
              </TableCell>
              <TableCell>
                <CustomerPortalBadge enabled={c.portal_enabled} />
              </TableCell>
              <TableCell className="text-end">
                <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <Can anyOf={[PERMS.customerWrite, PERMS.customerCreate]}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onPortal(c)}
                      aria-label="دسترسی پورتال"
                      title="دسترسی پورتال"
                    >
                      <KeyRound className="h-4 w-4" />
                    </Button>
                  </Can>
                  <Can anyOf={[PERMS.customerWrite, PERMS.customerCreate]}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onEdit(c)}
                      aria-label="ویرایش"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Can>
                  <Can code={PERMS.customerDelete}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => onDelete(c)}
                      aria-label="حذف"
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