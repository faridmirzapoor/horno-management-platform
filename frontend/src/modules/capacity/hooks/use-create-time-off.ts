"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { capacityApi } from "../api/capacity.api";
import { capacityKeys } from "./use-capacity-overview";
import type { TimeOffCreateParsed } from "../schemas/time-off.schema";

export function useCreateTimeOff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TimeOffCreateParsed) => capacityApi.createTimeOff(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["capacity"] });
    },
  });
}