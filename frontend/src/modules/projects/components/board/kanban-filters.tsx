"use client";

import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { cn } from "@/shared/lib/cn";
import { useProjectMembers } from "../../hooks/projects/use-project";
import { useProjects } from "../../hooks/projects/use-projects";
import { TASK_PRIORITIES } from "../../types/task";
import { TASK_PRIORITY_LABELS } from "../../constants";
import type { KanbanFilters } from "../../types/filters";
import type { TaskPriority } from "../../types/task";
import { Check, X } from "lucide-react";

interface Props {
  filters: KanbanFilters;
  onChange: (patch: Partial<KanbanFilters>) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  showProjectFilter?: boolean;
  projectId?: number;
  /** مقدار محلی input جستجو (کنترل‌شده از والد) */
  searchInput: string;
}

export function KanbanFiltersBar({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
  showProjectFilter,
  projectId,
  searchInput,
}: Props) {
  const membersQuery = useProjectMembers(projectId ?? null);
  const projectsQuery = useProjects({}, { enabled: !!showProjectFilter });

  const members = membersQuery.data ?? [];
  const projects = projectsQuery.data ?? [];

  return (
<div className="flex flex-wrap items-center gap-2 rounded-xl bg-card p-2">
      <div className="min-w-[180px] flex-1">
        <Input
          placeholder="جستجوی تسک..."
          value={searchInput}
          onChange={(e) => onChange({ search: e.target.value || undefined })}
          className="h-9"
        />
      </div>

      {/* پروژه (فقط سراسری) */}
      {showProjectFilter && (
        <Select
          value={filters.project_id ? String(filters.project_id) : "all"}
          onValueChange={(v) =>
            onChange({ project_id: v === "all" ? undefined : Number(v) })
          }
        >
          <SelectTrigger className="h-9 w-[180px]">
            <SelectValue placeholder="همه پروژه‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه پروژه‌ها</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* اولویت */}
      <Select
        value={filters.priority ?? "all"}
        onValueChange={(v) =>
          onChange({
            priority: v === "all" ? undefined : (v as TaskPriority),
          })
        }
      >
        <SelectTrigger className="h-9 w-[140px]">
          <SelectValue placeholder="اولویت" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">همه اولویت‌ها</SelectItem>
          {TASK_PRIORITIES.map((p) => (
            <SelectItem key={p} value={p}>
              {TASK_PRIORITY_LABELS[p]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* آواتار مسئول (فقط داخل پروژه) */}
      {projectId && members.length > 0 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange({ assignee_id: undefined })}
            className={cn(
              "flex h-9 items-center rounded-full border px-3 text-xs font-medium transition-colors",
              !filters.assignee_id
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground hover:bg-muted",
            )}
          >
            همه
          </button>

          {members.slice(0, 6).map((m) => {
            const active = filters.assignee_id === m.membership_id;
            return (
              <button
                key={m.membership_id}
                type="button"
                onClick={() =>
                  onChange({
                    assignee_id: active ? undefined : m.membership_id,
                  })
                }
                title={m.full_name || m.username}
                className={cn(
                  "relative h-9 w-9 rounded-full ring-2 ring-offset-2 ring-offset-background transition-all",
                  active
                    ? "ring-primary"
                    : "ring-transparent hover:ring-primary/30",
                )}
              >
                <Avatar className="h-full w-full">
                  <AvatarImage src={undefined} alt={m.full_name} />
                  <AvatarFallback
                    className={cn(
                      "text-[11px] font-semibold transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    {(m.full_name || m.username).charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </button>
            );
          })}

          {members.length > 6 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-9 min-w-9 items-center justify-center rounded-full border border-dashed bg-background px-2 text-xs text-muted-foreground hover:bg-muted"
                >
                  +{members.length - 6}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="max-h-64 overflow-y-auto"
              >
                <DropdownMenuLabel>بقیهٔ اعضا</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {members.slice(6).map((m) => (
                  <DropdownMenuItem
                    key={m.membership_id}
                    onClick={() =>
                      onChange({
                        assignee_id:
                          filters.assignee_id === m.membership_id
                            ? undefined
                            : m.membership_id,
                      })
                    }
                  >
                    <Avatar className="me-2 h-6 w-6">
                      <AvatarFallback className="text-[10px]">
                        {(m.full_name || m.username).charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 text-start">
                      {m.full_name || m.username}
                    </span>
                    {filters.assignee_id === m.membership_id && (
                      <Check className="ms-auto h-4 w-4 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}

      {/* چک‌باکس‌های shadcn */}
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Checkbox
            checked={filters.mine === true}
            onCheckedChange={(v) =>
              onChange({ mine: v === true ? true : undefined })
            }
          />
          تسک‌های من
        </label>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Checkbox
            checked={filters.unassigned === true}
            onCheckedChange={(v) =>
              onChange({ unassigned: v === true ? true : undefined })
            }
          />
          بدون مسئول
        </label>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Checkbox
            checked={filters.overdue === true}
            onCheckedChange={(v) =>
              onChange({ overdue: v === true ? true : undefined })
            }
          />
          سررسیدگذشته
        </label>
      </div>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="gap-1"
        >
          <X className="h-3.5 w-3.5" />
          پاک‌کردن
        </Button>
      )}
    </div>
  );
}