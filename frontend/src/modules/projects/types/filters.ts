import type { ContentStatus } from "./content";
import type { ProjectPriority, ProjectStatus } from "./project";
import type { TaskPriority, TaskStatus } from "./task";

export interface ProjectFilters {
  status?: ProjectStatus;
  priority?: ProjectPriority;
  manager_id?: number;
  customer_id?: number;
  overdue?: boolean;
  search?: string;
}

export interface ContentFilters {
  status?: ContentStatus;
  search?: string;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee_id?: number;
  content_id?: number;
  mine?: boolean;
  overdue?: boolean;
  parent_id?: number;
  top_level_only?: boolean;
  search?: string;
}

/**
 * فیلترهای کانبان.
 * - project_id: فقط در حالت سراسری معنی دارد (داخل پروژه از URL می‌آید).
 * - unassigned: در بک‌اند پارامتر صریح ندارد؛ سمت کلاینت اعمال می‌شود.
 */
export interface KanbanFilters extends TaskFilters {
  project_id?: number;
  unassigned?: boolean;
}