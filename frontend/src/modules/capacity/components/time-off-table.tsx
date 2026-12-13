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
import type {
  MemberTimeOff,
  TimeOffLeaveType,
  TimeOffStatus,
} from "../types/capacity";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { TimeOffStatusBadge } from "./time-off-status-badge";
import { TimeOffTypeBadge } from "./time-off-type-badge";

const LEAVE_LABELS: Record<TimeOffLeaveType, string> = {
  vacation: "مرخصی",
  sick: "استعلاجی",
  holiday: "تعطیلی",
  other: "سایر",
};

const STATUS_LABELS: Record<TimeOffStatus, string> = {
  pending: "در انتظار",
  approved: "تأییدشده",
  cancelled: "لغوشده",
};

const STATUS_STYLES: Record<TimeOffStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-gray-200 bg-gray-50 text-gray-600",
};

interface Props {
  items: MemberTimeOff[];
  onEdit: (t: MemberTimeOff) => void;
  onDelete: (t: MemberTimeOff) => void;
  onApprove: (t: MemberTimeOff) => void;
  onReject: (t: MemberTimeOff) => void;
}

export function TimeOffTable({
  items,
  onEdit,
  onDelete,
  onApprove,
  onReject,
}: Props) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>عضو</TableHead>
            <TableHead>نوع</TableHead>
            <TableHead>از</TableHead>
            <TableHead>تا</TableHead>
            <TableHead>دقیقه/روز</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead className="text-end">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.full_name}</TableCell>
              <TimeOffTypeBadge type={t.leave_type} />
              <TableCell className="text-xs">{t.start_date}</TableCell>
              <TableCell className="text-xs">{t.end_date}</TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {t.daily_minutes_off ?? "تمام روز"}
              </TableCell>
              <TableCell>
                <TimeOffStatusBadge status={t.status} />
              </TableCell>
              <TableCell className="text-end">
                <div className="flex items-center justify-end gap-1">
                  {t.status === "pending" && (
                    <>
                      <Can code={PERMS.capacityWrite}>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onApprove(t)}
                          aria-label="تأیید"
                          title="تأیید"
                        >
                          <Check className="h-4 w-4 text-emerald-600" />
                        </Button>
                      </Can>
                      <Can code={PERMS.capacityWrite}>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onReject(t)}
                          aria-label="رد"
                          title="رد"
                        >
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      </Can>
                    </>
                  )}
                  <Can code={PERMS.capacityWrite}>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(t)}
                      aria-label="ویرایش"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Can>
                  <Can code={PERMS.capacityWrite}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => onDelete(t)}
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
