import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type { ProjectMemberRole } from "../types/project";
import type { ProjectsOverview } from "../types/overview";

import type { ProjectFilters } from "../types/filters";
import type {
  Project,
  ProjectDetail,
  ProjectListResponse,
  ProjectMember,
} from "../types/project";
import type {
  ProjectCreateParsed,
  ProjectUpdateInput,
} from "../schemas/project.schema";

/** پارامترهای سرور برای لیست پروژه‌ها. */
type ProjectListParams = {
  status?: string;
  priority?: string;
  manager_id?: number;
  customer_id?: number;
  overdue?: boolean;
  search?: string;
};

function toListParams(filters: ProjectFilters): ProjectListParams {
  const out: ProjectListParams = {};
  if (filters.status) out.status = filters.status;
  if (filters.priority) out.priority = filters.priority;
  if (filters.manager_id) out.manager_id = filters.manager_id;
  if (filters.customer_id) out.customer_id = filters.customer_id;
  if (filters.overdue !== undefined) out.overdue = filters.overdue;
  if (filters.search) out.search = filters.search;
  return out;
}

/** بدنهٔ ساخت/ویرایش را از undefinedها پاک می‌کند (PATCH نباید undefined بفرستد). */
function cleanBody<T extends Record<string, unknown>>(input: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

export const projectsApi = {
  list: async (filters: ProjectFilters = {}): Promise<ProjectListResponse> => {
    return api.get<ProjectListResponse>(endpoints.projects.list(), {
      params: toListParams(filters),
    });
  },

  detail: (projectId: number): Promise<ProjectDetail> => {
    return api.get<ProjectDetail>(endpoints.projects.detail(projectId));
  },

  create: (input: ProjectCreateParsed): Promise<ProjectDetail> => {
    return api.post<ProjectDetail>(
      endpoints.projects.create(),
      cleanBody(input),
    );
  },

  update: (
    projectId: number,
    input: ProjectUpdateInput,
  ): Promise<ProjectDetail> => {
    return api.patch<ProjectDetail>(
      endpoints.projects.update(projectId),
      cleanBody(input),
    );
  },

  remove: (projectId: number): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(endpoints.projects.remove(projectId));
  },

  /** فهرست اعضای پروژه — برای فرم ساخت و کانبان به تفکیک نفرات. */
  members: async (projectId: number): Promise<ProjectMember[]> => {
    const res = await api.get<{ results: ProjectMember[] }>(
      endpoints.projects.members(projectId),
    );
    return res.results;
  },

  addMember: (
    projectId: number,
    input: { membership_id: number; role?: ProjectMemberRole },
  ): Promise<ProjectMember> => {
    return api.post<ProjectMember>(
      endpoints.projects.members(projectId),
      input,
    );
  },

  updateMember: (
    projectId: number,
    memberId: number,
    input: { role: ProjectMemberRole },
  ): Promise<ProjectMember> => {
    return api.patch<ProjectMember>(
      `${endpoints.projects.members(projectId)}/${memberId}`,
      input,
    );
  },

  removeMember: (
    projectId: number,
    memberId: number,
  ): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(
      `${endpoints.projects.members(projectId)}/${memberId}`,
    );
  },
  overview: (): Promise<ProjectsOverview> => {
    return api.get<ProjectsOverview>(endpoints.projects.overview());
  },
};
