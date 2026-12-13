"use client";

import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Button } from "@/shared/ui/button";
import type { MemberFilters } from "../../api/members.api";

interface Props {
  filters: MemberFilters;
  onChange: (patch: Partial<MemberFilters>) => void;
  onReset: () => void;
}

export function MemberFiltersBar({ filters, onChange, onReset }: Props) {
  const hasFilters = !!filters.search || filters.status !== undefined;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[200px] flex-1 space-y-1">
        <Label htmlFor="member-search" className="text-xs">
          جستجو
        </Label>
        <Input
          id="member-search"
          placeholder="نام، نام کاربری یا شماره..."
          value={filters.search ?? ""}
          onChange={(e) => onChange({ search: e.target.value || undefined })}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="member-status" className="text-xs">
          وضعیت
        </Label>
        <select
          id="member-status"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={filters.status ?? ""}
          onChange={(e) =>
            onChange({
              status: (e.target.value || undefined) as MemberFilters["status"],
            })
          }
        >
          <option value="">همه</option>
          <option value="active">فعال</option>
          <option value="suspended">تعلیق‌شده</option>
          <option value="removed">حذف‌شده</option>
        </select>
      </div>

      {hasFilters && (
        <Button variant="ghost" onClick={onReset}>
          پاک‌کردن فیلترها
        </Button>
      )}
    </div>
  );
}