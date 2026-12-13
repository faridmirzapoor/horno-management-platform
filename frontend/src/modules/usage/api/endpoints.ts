export const usageEndpoints = {
  wallet: (organizationId: string, productId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/usage/products/${encodeURIComponent(productId)}/wallet/`,
  ledger: (organizationId: string, productId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/usage/products/${encodeURIComponent(productId)}/ledger/`,
  reservations: (organizationId: string, productId: string) =>
    `/organizations/${encodeURIComponent(organizationId)}/usage/products/${encodeURIComponent(productId)}/reservations/`,
} as const;
