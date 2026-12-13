import type { ContentStatus } from "./types/content";
import type { ProjectPriority, ProjectMemberRole, ProjectStatus } from "./types/project";
import type { TaskPriority, TaskStatus } from "./types/task";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: "برنامه‌ریزی",
  active: "در حال اجرا",
  on_hold: "متوقف",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
};

export const PROJECT_PRIORITY_LABELS: Record<ProjectPriority, string> = {
  low: "کم",
  medium: "متوسط",
  high: "زیاد",
  critical: "بحرانی",
};

export const PROJECT_MEMBER_ROLE_LABELS: Record<ProjectMemberRole, string> = {
  lead: "سرپرست پروژه",
  member: "عضو اجرایی",
  viewer: "ناظر",
};

export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  planned: "برنامه‌ریزی‌شده",
  in_progress: "در حال انجام",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "در صف انجام",
  in_progress: "در حال انجام",
  in_review: "در انتظار بررسی",
  blocked: "مسدودشده",
  done: "انجام‌شده",
  cancelled: "لغوشده",
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "کم",
  medium: "متوسط",
  high: "زیاد",
  urgent: "فوری",
};

/**
 * ترتیب نمایش ستون‌های کانبان (۵ ستون فعال).
 * cancelled طبق تصمیم فقط از طریق فیلتر دیده می‌شود.
 */
export const KANBAN_COLUMNS: TaskStatus[] = [
  "todo",
  "in_progress",
  "in_review",
  "blocked",
  "done",
];

/** فقط برای منوی فیلتر — شامل cancelled. */
export const ALL_TASK_STATUSES: TaskStatus[] = [...KANBAN_COLUMNS, "cancelled"];