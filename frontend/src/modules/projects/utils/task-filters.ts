import type { KanbanFilters } from "../types/filters";
import type { Task } from "../types/task";

/** فیلترهایی که سرور قبول می‌کند. */
const SERVER_KEYS = new Set([
  "status",
  "priority",
  "assignee_id",
  "content_id",
  "mine",
  "overdue",
  "parent_id",
  "top_level_only",
  "search",
]);

/**
 * فیلترهای کانبان را به params سرور تبدیل می‌کند.
 * unassigned سمت کلاینت اعمال می‌شود (بک‌اند پارامتر صریح ندارد).
 */
export function toServerParams(filters: KanbanFilters): Record<string, string | boolean | number> {
  const out: Record<string, string | boolean | number> = {};
  for (const [k, v] of Object.entries(filters)) {
    if (!SERVER_KEYS.has(k)) continue;
    if (v === undefined || v === null || v === "") continue;
    out[k] = v as string | boolean | number;
  }
  return out;
}

/** فیلتر سمت کلاینت (unassigned). */
export function applyClientFilters(tasks: Task[], filters: KanbanFilters): Task[] {
  if (!filters.unassigned) return tasks;
  return tasks.filter((t) => t.assignee_id == null);
}