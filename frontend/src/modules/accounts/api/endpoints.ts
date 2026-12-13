export const endpoints = {
  accounts: {
    me: () => "/accounts/me",
    changePassword: () => "/accounts/password/change",
  },
} as const;