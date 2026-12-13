import type { ProjectPriority, ProjectStatus } from "./project";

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
  contents_count: number;
  completed_contents: number;
  progress_percent: number;
}

export interface ProjectsOverview {
  total_projects: number;
  by_status: Record<string, number>;
  overdue_projects: number;
  total_contents: number;
  completed_contents: number;
  projects: ProjectOverviewItem[];
}