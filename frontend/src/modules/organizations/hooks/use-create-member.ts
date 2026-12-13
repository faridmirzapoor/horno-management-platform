"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { membersApi, type CreateMemberInput } from "../api/members.api";
import { memberKeys } from "../queries/keys";

export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMemberInput) => membersApi.create(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: memberKeys.lists() });
    },
  });
}