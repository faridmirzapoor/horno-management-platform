// src/modules/projects/api/contents.api.ts
import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type { ContentFilters } from "../types/filters";
import type { Content, ContentListResponse } from "../types/content";
import type {
  ContentCreateParsed,
  ContentUpdateInput,
} from "../schemas/content.schema";

type ListParams = { status?: string; search?: string };

function toListParams(filters: ContentFilters): ListParams {
  const out: ListParams = {};
  if (filters.status) out.status = filters.status;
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

export const contentsApi = {
  list: async (
    projectId: number,
    filters: ContentFilters = {},
  ): Promise<Content[]> => {
    const res = await api.get<ContentListResponse>(
      endpoints.contents.list(projectId),
      {
        params: toListParams(filters),
      },
    );
    return res.results;
  },

  create: (projectId: number, input: ContentCreateParsed): Promise<Content> => {
    return api.post<Content>(
      endpoints.contents.create(projectId),
      cleanBody(input),
    );
  },

  update: (
    projectId: number,
    contentId: number,
    input: ContentUpdateInput,
  ): Promise<Content> => {
    return api.patch<Content>(
      endpoints.contents.update(projectId, contentId),
      cleanBody(input),
    );
  },

  remove: (
    projectId: number,
    contentId: number,
  ): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(
      endpoints.contents.remove(projectId, contentId),
    );
  },
  reorder: (
    projectId: number,
    contentId: number,
    order: number,
  ): Promise<Content> => {
    return api.patch<Content>(endpoints.contents.update(projectId, contentId), {
      order,
    });
  },
};
