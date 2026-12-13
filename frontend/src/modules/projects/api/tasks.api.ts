import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type { KanbanFilters, TaskFilters } from "../types/filters";
import type {
  Task,
  TaskDetail,
  TaskListResponse,
  TaskStatus,
  TaskComment,
  TaskStatusHistory,
} from "../types/task";
import type { TaskCreateParsed, TaskUpdateInput } from "../schemas/task.schema";
import type { TaskSupervision } from "../types/supervision";

/** پارامترهای سرور. unassigned را حذف می‌کنیم (سمت کلاینت اعمال می‌شود). */
type ListParams = {
  status?: string;
  priority?: string;
  assignee_id?: number;
  content_id?: number;
  project_id?: number;
  parent_id?: number;
  mine?: boolean;
  overdue?: boolean;
  top_level_only?: boolean;
  search?: string;
};

function toListParams(filters: KanbanFilters): ListParams {
  const out: ListParams = {};
  if (filters.status) out.status = filters.status;
  if (filters.priority) out.priority = filters.priority;
  if (filters.assignee_id) out.assignee_id = filters.assignee_id;
  if (filters.content_id) out.content_id = filters.content_id;
  if (filters.project_id) out.project_id = filters.project_id;
  if (filters.parent_id) out.parent_id = filters.parent_id;
  if (filters.mine !== undefined) out.mine = filters.mine;
  if (filters.overdue !== undefined) out.overdue = filters.overdue;
  if (filters.top_level_only !== undefined)
    out.top_level_only = filters.top_level_only;
  if (filters.search) out.search = filters.search;
  return out;
}

function cleanBody<T extends Record<string, unknown>>(input: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

export const tasksApi = {
  /** سراسری — GET /tasks/ */
  listGlobal: async (filters: KanbanFilters = {}): Promise<Task[]> => {
    const res = await api.get<TaskListResponse>(endpoints.tasks.globalList(), {
      params: toListParams(filters),
    });
    return res.results;
  },

  /** تسک‌های یک پروژه — GET /projects/{id}/tasks/ */
  listByProject: async (
    projectId: number,
    filters: KanbanFilters = {},
  ): Promise<Task[]> => {
    const res = await api.get<TaskListResponse>(
      endpoints.tasks.projectList(projectId),
      { params: toListParams(filters) },
    );
    return res.results;
  },

  /** تسک‌های یک کانتنت */
  listByContent: async (
    projectId: number,
    contentId: number,
    filters: TaskFilters = {},
  ): Promise<Task[]> => {
    const res = await api.get<TaskListResponse>(
      endpoints.tasks.contentList(projectId, contentId),
      { params: toListParams(filters) },
    );
    return res.results;
  },

  /** ساخت تسک داخل کانتنت */
  createInContent: (
    projectId: number,
    contentId: number,
    input: TaskCreateParsed,
  ): Promise<TaskDetail> => {
    return api.post<TaskDetail>(
      endpoints.tasks.contentCreate(projectId, contentId),
      cleanBody(input),
    );
  },

  detail: (taskId: number): Promise<TaskDetail> => {
    return api.get<TaskDetail>(endpoints.tasks.detail(taskId));
  },

  update: (taskId: number, input: TaskUpdateInput): Promise<TaskDetail> => {
    return api.patch<TaskDetail>(
      endpoints.tasks.update(taskId),
      cleanBody(input),
    );
  },

  remove: (taskId: number): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(endpoints.tasks.remove(taskId));
  },

  transition: (
    taskId: number,
    toStatus: TaskStatus,
    note?: string,
  ): Promise<TaskDetail> => {
    return api.post<TaskDetail>(endpoints.tasks.transition(taskId), {
      status: toStatus,
      note: note ?? "",
    });
  },

  assign: (
    taskId: number,
    assigneeId: number | null,
    note?: string,
  ): Promise<TaskDetail> => {
    return api.post<TaskDetail>(endpoints.tasks.assign(taskId), {
      assignee_id: assigneeId,
      note: note ?? "",
    });
  },

  /** فهرست کامنت‌های تسک — GET /tasks/{id}/comments/ */
  listComments: async (taskId: number): Promise<TaskComment[]> => {
    const res = await api.get<{ results: TaskComment[] }>(
      endpoints.tasks.comments(taskId),
    );
    return res.results;
  },

  /** ثبت کامنت — POST /tasks/{id}/comments/ */
  addComment: (
    taskId: number,
    input: { body: string; is_internal?: boolean },
  ): Promise<TaskComment> => {
    return api.post<TaskComment>(endpoints.tasks.comments(taskId), {
      body: input.body,
      is_internal: input.is_internal ?? false,
    });
  },

  /** تاریخچهٔ تسک — GET /tasks/{id}/history/ */
  listHistory: async (taskId: number): Promise<TaskStatusHistory[]> => {
    const res = await api.get<{ results: TaskStatusHistory[] }>(
      endpoints.tasks.history(taskId),
    );
    return res.results;
  },
  supervision: (): Promise<TaskSupervision> => {
    return api.get<TaskSupervision>("/tasks/supervision");
  },
};
