import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type { MeResponse } from "@/core/auth/types";

export interface UpdateProfileInput {
  first_name?: string;
  last_name?: string;
}

export const profileApi = {
  updateMe: (input: UpdateProfileInput) =>
    api.patch<MeResponse>(endpoints.accounts.me(), input),
};