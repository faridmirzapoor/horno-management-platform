"use client";

import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Button } from "@/shared/ui/button";
import type { CustomerFilters } from "../../api/customers.api";

interface Props {
  filters: CustomerFilters;
  onChange: (patch: Partial<CustomerFilters>) => void;
  onReset: () => void;
}

export function CustomerFiltersBar({ filters, onChange, onReset }: Props) {
  const hasFilters = !!filters.search || filters.is_active !== undefined;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[200px] flex-1 space-y-1">
        <Label htmlFor="customer-search" className="text-xs">
          جستجو
        </Label>
        <Input
          id="customer-search"
          placeholder="نام، کد، شرکت یا تماس..."
          value={filters.search ?? ""}
          onChange={(e) => onChange({ search: e.target.value || undefined })}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="customer-status" className="text-xs">
          وضعیت
        </Label>
        <select
          id="customer-status"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={
            filters.is_active === undefined ? "" : String(filters.is_active)
          }
          onChange={(e) => {
            const v = e.target.value;
            onChange({
              is_active: v === "" ? undefined : v === "true",
            });
          }}
        >
          <option value="">همه</option>
          <option value="true">فعال</option>
          <option value="false">غیرفعال</option>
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