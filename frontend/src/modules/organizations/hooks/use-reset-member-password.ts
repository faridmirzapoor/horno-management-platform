"use client";

import { useMutation } from "@tanstack/react-query";
import { membersApi, type ResetMemberPasswordInput } from "../api/members.api";

export function useResetMemberPassword() {
  return useMutation({
    mutationFn: ({
      memberId,
      input,
    }: {
      memberId: number;
      input: ResetMemberPasswordInput;
    }) => membersApi.resetPassword(memberId, input),
  });
}