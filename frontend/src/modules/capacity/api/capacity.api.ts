import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type {
  CapacityOverview,
  CapacityProfileListResponse,
  MemberCapacityProfile,
  MemberTimeOff,
  MemberTimeOffListResponse,
} from "../types/capacity";
import type {
  CapacityProfileUpsertParsed,
  TimeOffCreateParsed,
  TimeOffUpdateInput,
} from "../schemas/time-off.schema";

export interface CapacityOverviewParams {
  date_from?: string;
  date_to?: string;
  membership_id?: number;
}

export interface TimeOffFilters {
  date_from?: string;
  date_to?: string;
  leave_type?: string;
  membership_id?: number;
  status?: string;
}

function toParams(obj: Record<string, unknown>) {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null && v !== "") {
      out[k] = v as string | number | boolean;
    }
  }
  return out;
}

function cleanBody<T extends Record<string, unknown>>(input: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

export const capacityApi = {
  // ---- overview ----
  overview: (params?: CapacityOverviewParams): Promise<CapacityOverview> => {
    return api.get<CapacityOverview>(endpoints.capacity.overview(), {
      params: toParams((params ?? {}) as Record<string, unknown>),
    });
  },

  // ---- profiles ----
  profiles: async (): Promise<MemberCapacityProfile[]> => {
    const res = await api.get<CapacityProfileListResponse>(
      endpoints.capacity.profiles(),
    );
    return res.results;
  },

  upsertProfile: (
    membershipId: number,
    input: CapacityProfileUpsertParsed,
  ): Promise<MemberCapacityProfile> => {
    return api.put<MemberCapacityProfile>(
      endpoints.capacity.profile(membershipId),
      cleanBody(input),
    );
  },

  // ---- time-offs ----
  timeOffs: async (filters: TimeOffFilters = {}): Promise<MemberTimeOff[]> => {
    const res = await api.get<MemberTimeOffListResponse>(
      endpoints.capacity.timeOffs(),
      { params: toParams(filters as Record<string, unknown>) },
    );
    return res.results;
  },

  createTimeOff: (input: TimeOffCreateParsed): Promise<MemberTimeOff> => {
    return api.post<MemberTimeOff>(
      endpoints.capacity.timeOffs(),
      cleanBody(input),
    );
  },

  updateTimeOff: (
    id: number,
    input: TimeOffUpdateInput,
  ): Promise<MemberTimeOff> => {
    return api.patch<MemberTimeOff>(
      endpoints.capacity.timeOff(id),
      cleanBody(input),
    );
  },

  removeTimeOff: (id: number): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(endpoints.capacity.timeOff(id));
  },
};