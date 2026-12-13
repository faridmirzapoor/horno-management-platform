"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { capacityApi } from "../api/capacity.api";

export function useDeleteTimeOff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => capacityApi.removeTimeOff(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["capacity"] });
    },
  });
}