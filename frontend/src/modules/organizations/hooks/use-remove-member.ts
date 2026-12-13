"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { membersApi } from "../api/members.api";
import { memberKeys } from "../queries/keys";

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: number) => membersApi.remove(memberId),
    onSuccess: (_data, memberId) => {
      qc.removeQueries({ queryKey: memberKeys.detail(memberId) });
      void qc.invalidateQueries({ queryKey: memberKeys.lists() });
    },
  });
}