export interface MemberCapacityOverviewItem {
  membership_id: number;
  username: string;
  full_name: string;
  role_names: string[];
  weekly_capacity_minutes: number;
  daily_capacity_minutes: number;
  working_days_count: number;
  gross_capacity_minutes: number;
  time_off_minutes: number;
  available_minutes: number;
  open_tasks_count: number;
  assigned_estimated_minutes: number;
  logged_minutes: number;
  remaining_minutes: number;
  utilization_percent: number;
  is_overallocated: boolean;
}

export interface CapacityOverview {
  date_from: string;
  date_to: string;
  total_members: number;
  overallocated_members: number;
  total_available_minutes: number;
  total_time_off_minutes: number;
  total_assigned_estimated_minutes: number;
  total_logged_minutes: number;
  team_utilization_percent: number;
  members: MemberCapacityOverviewItem[];
}

export type TimeOffLeaveType = "vacation" | "sick" | "holiday" | "other";
export type TimeOffStatus = "pending" | "approved" | "cancelled";

export interface MemberTimeOff {
  id: number;
  organization_id: number;
  membership_id: number;
  username: string;
  full_name: string;
  start_date: string;
  end_date: string;
  leave_type: TimeOffLeaveType;
  status: TimeOffStatus;
  daily_minutes_off: number | null;
  reason: string;
  created_at: string;
  updated_at: string;
}

export interface MemberTimeOffListResponse {
  results: MemberTimeOff[];
}

export interface MemberCapacityProfile {
  id: number;
  organization_id: number;
  membership_id: number;
  username: string;
  full_name: string;
  weekly_capacity_minutes: number;
  daily_capacity_minutes: number;
  working_days: number[];
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CapacityProfileListResponse {
  results: MemberCapacityProfile[];
}