export interface WorkLogMemberSummaryItem {
  membership_id: number;
  username: string;
  full_name: string;
  total_minutes: number;
  total_hours: number;
  entries_count: number;
}

export interface WorkLogProjectSummaryItem {
  project_id: number;
  project_code: string;
  project_name: string;
  total_minutes: number;
  total_hours: number;
  entries_count: number;
}

export interface WorkLogSummary {
  total_entries: number;
  total_minutes: number;
  total_hours: number;
  running_timers: number;
  by_member: WorkLogMemberSummaryItem[];
  by_project: WorkLogProjectSummaryItem[];
}