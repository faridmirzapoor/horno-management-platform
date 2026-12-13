import { KANBAN_COLUMNS } from "../constants";
import type { Task, TaskStatus } from "../types/task";

/**
 * تسک‌ها را بر اساس وضعیت گروه‌بندی می‌کند.
 * فقط ۵ ستون فعال (KANBAN_COLUMNS)؛ cancelled در ستون‌ها نمی‌آید
 * (طبق تصمیم: cancelled فقط از طریق فیلتر دیده می‌شود).
 */
export function groupTasksByStatus(
  tasks: Task[],
  columns: TaskStatus[] = KANBAN_COLUMNS,
): Record<TaskStatus, Task[]> {
  const out = {} as Record<TaskStatus, Task[]>;
  for (const col of columns) out[col] = [];
  for (const task of tasks) {
    if (out[task.status]) out[task.status].push(task);
  }
  return out;
}