"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { capacityApi } from "../api/capacity.api";
import { capacityKeys } from "./use-capacity-overview";
import type { CapacityProfileUpsertParsed } from "../schemas/time-off.schema";

export function useUpsertCapacityProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      membershipId,
      input,
    }: {
      membershipId: number;
      input: CapacityProfileUpsertParsed;
    }) => capacityApi.upsertProfile(membershipId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: capacityKeys.profiles() });
      void qc.invalidateQueries({ queryKey: [...capacityKeys.all, "overview"] });
    },
  });
}