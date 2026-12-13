export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "in_review",
  "blocked",
  "done",
  "cancelled",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

/** ماتریس گذار — آینهٔ ALLOWED_TRANSITIONS در Task model. */
export const ALLOWED_TRANSITIONS: Record<TaskStatus, ReadonlySet<TaskStatus>> = {
  todo: new Set(["in_progress", "blocked", "cancelled"]),
  in_progress: new Set(["in_review", "done", "blocked", "todo", "cancelled"]),
  in_review: new Set(["done", "in_progress", "blocked", "cancelled"]),
  blocked: new Set(["todo", "in_progress", "cancelled"]),
  done: new Set(["in_progress", "in_review"]),
  cancelled: new Set(["todo"]),
};

export function canTransition(from: TaskStatus, to: TaskStatus): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from]?.has(to) ?? false;
}

export interface Task {
  id: number;
  organization_id: number;
  project_id: number;
  project_code: string;
  project_name: string;
  content_id: number | null;
  content_code: string | null;
  content_title: string | null;
  parent_id: number | null;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: number | null;
  assignee_name: string | null;
  reporter_id: number | null;
  reporter_name: string | null;
  due_date: string | null;
  estimated_minutes: number | null;
  started_at: string | null;
  completed_at: string | null;
  order: number;
  is_overdue: boolean;
  subtasks_count: number;
  created_at: string;
  updated_at: string;
}

export interface TaskComment {
  id: number;
  task_id: number;
  author_id: number | null;
  author_name: string | null;
  body: string;
  is_internal: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskStatusHistory {
  id: number;
  task_id: number;
  actor_id: number | null;
  actor_name: string | null;
  event_type: "created" | "status_changed" | "assigned" | "updated";
  from_status: string;
  to_status: string;
  from_assignee_id: number | null;
  from_assignee_name: string | null;
  to_assignee_id: number | null;
  to_assignee_name: string | null;
  note: string;
  created_at: string;
}

export interface TaskDetail extends Task {
  subtasks: Task[];
  comments: TaskComment[];
  history: TaskStatusHistory[];
}

export interface TaskListResponse {
  results: Task[];
}