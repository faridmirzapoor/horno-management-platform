export const endpoints = {
  capacity: {
    overview: () => "/capacity/overview",
    profiles: () => "/capacity/profiles",
    profile: (membershipId: number) => `/capacity/profiles/${membershipId}`,
    timeOffs: () => "/capacity/time-offs",
    timeOff: (id: number) => `/capacity/time-offs/${id}`,
  },
} as const;