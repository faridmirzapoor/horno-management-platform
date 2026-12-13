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
import { useMembers } from "@/modules/organizations/hooks/use-members";
import { timeOffCreateSchema } from "../schemas/time-off.schema";
import type {
  TimeOffCreateParsed,
  TimeOffUpdateInput,
} from "../schemas/time-off.schema";
import type { MemberTimeOff, TimeOffLeaveType, TimeOffStatus } from "../types/capacity";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: MemberTimeOff | null;
  onSubmitCreate: (input: TimeOffCreateParsed) => void;
  onSubmitUpdate: (input: TimeOffUpdateInput) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export function TimeOffFormDialog({
  open,
  onOpenChange,
  initial,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
  errorMessage,
}: Props) {
  const isEdit = !!initial;
  const [membershipId, setMembershipId] = useState<number | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [leaveType, setLeaveType] = useState<TimeOffLeaveType>("vacation");
  const [status, setStatus] = useState<TimeOffStatus>("pending");
  const [dailyMinutes, setDailyMinutes] = useState<number | "">("");
  const [reason, setReason] = useState("");
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const membersQuery = useMembers({ status: "active" }, { enabled: open });
  const members = membersQuery.data ?? [];

  useEffect(() => {
    if (!open) return;
    setMembershipId(initial?.membership_id ?? "");
    setStartDate(initial?.start_date ?? "");
    setEndDate(initial?.end_date ?? "");
    setLeaveType(initial?.leave_type ?? "vacation");
    setStatus(initial?.status ?? "pending");
    setDailyMinutes(initial?.daily_minutes_off ?? "");
    setReason(initial?.reason ?? "");
    setLocalErrors({});
  }, [open, initial]);

  const handleSubmit = () => {
    setLocalErrors({});
    const parsed = timeOffCreateSchema.safeParse({
      membership_id: typeof membershipId === "number" ? membershipId : null,
      start_date: startDate,
      end_date: endDate,
      leave_type: leaveType,
      status,
      daily_minutes_off: typeof dailyMinutes === "number" ? dailyMinutes : null,
      reason: reason.trim() || undefined,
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
    if (isEdit) onSubmitUpdate(parsed.data);
    else onSubmitCreate(parsed.data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش مرخصی" : "ثبت مرخصی"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          {!isEdit && (
            <div className="space-y-1">
              <Label>عضو *</Label>
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={membershipId}
                onChange={(e) =>
                  setMembershipId(e.target.value ? Number(e.target.value) : "")
                }
              >
                <option value="">— انتخاب عضو —</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.user.full_name || m.user.username}
                  </option>
                ))}
              </select>
              {localErrors.membership_id && (
                <p className="text-xs text-destructive">{localErrors.membership_id}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>از تاریخ *</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              {localErrors.start_date && (
                <p className="text-xs text-destructive">{localErrors.start_date}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label>تا تاریخ *</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              {localErrors.end_date && (
                <p className="text-xs text-destructive">{localErrors.end_date}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>نوع</Label>
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as TimeOffLeaveType)}
              >
                <option value="vacation">مرخصی</option>
                <option value="sick">استعلاجی</option>
                <option value="holiday">تعطیلی</option>
                <option value="other">سایر</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>وضعیت</Label>
              <select
                className="h-9 w-full rounded-md border bg-background px-2 text-sm"
                value={status}
                onChange={(e) => setStatus(e.target.value as TimeOffStatus)}
              >
                <option value="pending">در انتظار</option>
                <option value="approved">تأییدشده</option>
                <option value="cancelled">لغوشده</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label>دقیقه/روز (خالی = تمام روز)</Label>
            <Input
              type="number"
              min={30}
              max={1440}
              value={dailyMinutes}
              onChange={(e) =>
                setDailyMinutes(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="مثلاً 240 برای نیم‌روز"
            />
          </div>

          <div className="space-y-1">
            <Label>دلیل / توضیحات</Label>
            <textarea
              className="min-h-16 w-full rounded-md border bg-background p-2 text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={255}
            />
          </div>

          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !startDate || !endDate || (!isEdit && !membershipId)}
          >
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "ثبت"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}