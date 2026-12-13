"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { membersApi, type UpdateMemberInput } from "../api/members.api";
import { memberKeys } from "../queries/keys";

export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      input,
    }: {
      memberId: number;
      input: UpdateMemberInput;
    }) => membersApi.update(memberId, input),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: memberKeys.detail(vars.memberId) });
      void qc.invalidateQueries({ queryKey: memberKeys.lists() });
    },
  });
}