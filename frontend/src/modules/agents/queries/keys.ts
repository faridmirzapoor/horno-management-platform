export const agentKeys = {
  all: ["agents"] as const,
  me: () => [...agentKeys.all, "me"] as const,
  member: (membershipId: number) =>
    [...agentKeys.all, "member", membershipId] as const,
  lists: () => [...agentKeys.all, "list"] as const,
};
