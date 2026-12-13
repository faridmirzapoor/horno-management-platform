"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileApi, type UpdateProfileInput } from "../api/profile.api";

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => profileApi.updateMe(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  });
}