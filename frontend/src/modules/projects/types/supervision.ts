import type { TaskStatus } from "./task";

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

export interface RecentTaskActivityItem {
  id: number;
  task_id: number;
  task_code: string;
  task_title: string;
  actor_name: string | null;
  event_type: "created" | "status_changed" | "assigned" | "updated";
  from_status: string;
  to_status: string;
  note: string;
  created_at: string;
}

export interface TaskSupervision {
  total_tasks: number;
  by_status: Partial<Record<TaskStatus, number>>;
  by_priority: Record<string, number>;
  overdue_tasks: number;
  member_workload: MemberWorkloadItem[];
  recent_activity: RecentTaskActivityItem[];
}