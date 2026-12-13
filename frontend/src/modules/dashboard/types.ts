export type TaskStatus = "todo" | "in_progress" | "in_review" | "blocked" | "done" | "cancelled";
export type ProjectStatus = "planning" | "active" | "on_hold" | "completed" | "cancelled";
export type ProjectPriority = "low" | "medium" | "high" | "critical";

export interface MemberWorkloadItem {
  membership_id: number;
  user_id: number;
  full_name: string;
  role_names: string[];
  total_assigned: number;
  todo: number;
  in_progress: number;
  in_review: number;
  blocked: number;
  done: number;
  overdue: number;
}

export interface TaskSupervision {
  total_tasks: number;
  by_status: Record<string, number>;
  by_priority: Record<string, number>;
  overdue_tasks: number;
  member_workload: MemberWorkloadItem[];
}

export interface ProjectOverviewItem {
  id: number;
  code: string;
  name: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  due_date: string | null;
  total_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  progress_percent: number;
}

export interface ProjectOverview {
  total_projects: number;
  by_status: Record<string, number>;
  overdue_projects: number;
  projects: ProjectOverviewItem[];
}

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  planning: "برنامه‌ریزی",
  active: "در حال اجرا",
  on_hold: "متوقف",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
};

export const PROJECT_STATUS_STYLE: Record<ProjectStatus, string> = {
  planning: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  active: "bg-blue-500/10 text-blue-600 dark:text-blue-300",
  on_hold: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
  completed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  cancelled: "bg-red-500/10 text-red-600 dark:text-red-300",
};

export const PROJECT_PRIORITY_LABEL: Record<ProjectPriority, string> = {
  low: "کم",
  medium: "متوسط",
  high: "زیاد",
  critical: "بحرانی",
};