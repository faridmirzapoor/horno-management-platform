export const endpoints = {
  agents: {
    me: () => "/agents/me",
    member: (membershipId: number) => `/agents/members/${membershipId}`,
    consume: () => "/agents/consume",
  },
} as const;