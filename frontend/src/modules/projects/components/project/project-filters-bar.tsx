"use client";

import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Button } from "@/shared/ui/button";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
} from "../../types/project";
import type { ProjectFilters } from "../../types/filters";
import {
  PROJECT_PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
} from "../../constants";

interface Props {
  filters: ProjectFilters;
  onChange: (patch: Partial<ProjectFilters>) => void;
  onReset: () => void;
}

export function ProjectFiltersBar({ filters, onChange, onReset }: Props) {
  const hasFilters =
    !!filters.status ||
    !!filters.priority ||
    !!filters.overdue ||
    !!filters.search;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[200px] flex-1 space-y-1">
        <Label htmlFor="project-search" className="text-xs">
          جستجو
        </Label>
        <Input
          id="project-search"
          placeholder="نام یا کد پروژه..."
          value={filters.search ?? ""}
          onChange={(e) => onChange({ search: e.target.value || undefined })}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="project-status" className="text-xs">
          وضعیت
        </Label>
        <select
          id="project-status"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={filters.status ?? ""}
          onChange={(e) =>
            onChange({ status: (e.target.value || undefined) as ProjectFilters["status"] })
          }
        >
          <option value="">همه</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {PROJECT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="project-priority" className="text-xs">
          اولویت
        </Label>
        <select
          id="project-priority"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={filters.priority ?? ""}
          onChange={(e) =>
            onChange({
              priority: (e.target.value || undefined) as ProjectFilters["priority"],
            })
          }
        >
          <option value="">همه</option>
          {PROJECT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PROJECT_PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
      </div>

      <label className="flex h-9 items-center gap-2 rounded-md border px-3 text-sm">
        <input
          type="checkbox"
          checked={filters.overdue === true}
          onChange={(e) => onChange({ overdue: e.target.checked || undefined })}
        />
        فقط سررسیدگذشته
      </label>

      {hasFilters && (
        <Button variant="ghost" onClick={onReset}>
          پاک‌کردن فیلترها
        </Button>
      )}
    </div>
  );
}