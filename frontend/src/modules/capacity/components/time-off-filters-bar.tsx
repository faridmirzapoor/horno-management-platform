"use client";

import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Button } from "@/shared/ui/button";
import type { TimeOffFilters } from "../api/capacity.api";

interface Props {
  filters: TimeOffFilters;
  onChange: (patch: Partial<TimeOffFilters>) => void;
  onReset: () => void;
}

export function TimeOffFiltersBar({ filters, onChange, onReset }: Props) {
  const hasFilters =
    !!filters.date_from ||
    !!filters.date_to ||
    !!filters.leave_type ||
    !!filters.status;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <Label className="text-xs">از تاریخ</Label>
        <Input
          type="date"
          value={filters.date_from ?? ""}
          onChange={(e) => onChange({ date_from: e.target.value || undefined })}
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">تا تاریخ</Label>
        <Input
          type="date"
          value={filters.date_to ?? ""}
          onChange={(e) => onChange({ date_to: e.target.value || undefined })}
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">نوع</Label>
        <select
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={filters.leave_type ?? ""}
          onChange={(e) => onChange({ leave_type: e.target.value || undefined })}
        >
          <option value="">همه</option>
          <option value="vacation">مرخصی</option>
          <option value="sick">استعلاجی</option>
          <option value="holiday">تعطیلی</option>
          <option value="other">سایر</option>
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">وضعیت</Label>
        <select
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={filters.status ?? ""}
          onChange={(e) => onChange({ status: e.target.value || undefined })}
        >
          <option value="">همه</option>
          <option value="pending">در انتظار</option>
          <option value="approved">تأییدشده</option>
          <option value="cancelled">لغوشده</option>
        </select>
      </div>
      {hasFilters && (
        <Button variant="ghost" onClick={onReset}>
          پاک‌کردن
        </Button>
      )}
    </div>
  );
}