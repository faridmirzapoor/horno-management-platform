// src/modules/customers/api/endpoints.ts
export const endpoints = {
  customers: {
    list: () => "/customers",
    create: () => "/customers",
    detail: (customerId: number) => `/customers/${customerId}`,
    update: (customerId: number) => `/customers/${customerId}`,
    remove: (customerId: number) => `/customers/${customerId}`,
    portalAccess: (customerId: number) => `/customers/${customerId}/portal-access`,
  },
} as const;