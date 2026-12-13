export const PROJECT_STATUSES = [
  "planning",
  "active",
  "on_hold",
  "completed",
  "cancelled",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_PRIORITIES = ["low", "medium", "high", "critical"] as const;
export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];

export const PROJECT_MEMBER_ROLES = ["lead", "member", "viewer"] as const;
export type ProjectMemberRole = (typeof PROJECT_MEMBER_ROLES)[number];

export interface Project {
  id: number;
  organization_id: number;
  customer_id: number | null;
  customer_name: string | null;
  code: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  manager_id: number | null;
  manager_name: string | null;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  total_tasks: number;
  completed_tasks: number;
  active_tasks: number;
  overdue_tasks: number;
  contents_count: number;
  completed_contents: number;
  progress_percent: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: number;
  project_id: number;
  membership_id: number;
  user_id: number;
  username: string;
  full_name: string;
  role_names: string[];
  role: ProjectMemberRole;
  created_at: string;
}

/** پاسخ GET /projects/{id}/ — همراه با members و contents (خالی؛ contents از endpoint خودش). */
export interface ProjectDetail extends Project {
  members: ProjectMember[];
  contents: import("./content").Content[];
}

export interface ProjectListResponse {
  results: Project[];
}