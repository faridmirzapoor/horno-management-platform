"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { capacityApi } from "../api/capacity.api";
import type { TimeOffUpdateInput } from "../schemas/time-off.schema";

export function useUpdateTimeOff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: TimeOffUpdateInput }) =>
      capacityApi.updateTimeOff(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["capacity"] });
    },
  });
}