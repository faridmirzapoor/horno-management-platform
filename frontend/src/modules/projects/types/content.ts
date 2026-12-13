export const CONTENT_STATUSES = ["planned", "in_progress", "completed", "cancelled"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export interface Content {
  id: number;
  organization_id: number;
  project_id: number;
  code: string;
  title: string;
  description: string;
  status: ContentStatus;
  due_date: string | null;
  completed_at: string | null;
  order: number;
  total_tasks: number;
  completed_tasks: number;
  active_tasks: number;
  overdue_tasks: number;
  progress_percent: number;
  created_at: string;
  updated_at: string;
}

export interface ContentListResponse {
  results: Content[];
}