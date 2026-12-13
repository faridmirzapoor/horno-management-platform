function organizationPath(organizationId: string) {
  return `/organizations/${organizationId}/billing`;
}

export const billingEndpoints = {
  offers: (organizationId: string) =>
    `${organizationPath(organizationId)}/plans/`,
  orders: (organizationId: string) =>
    `${organizationPath(organizationId)}/orders/`,
  order: (organizationId: string, orderId: string) =>
    `${organizationPath(organizationId)}/orders/${orderId}/`,
  cancelOrder: (organizationId: string, orderId: string) =>
    `${organizationPath(organizationId)}/orders/${orderId}/cancel/`,
  subscriptions: (organizationId: string) =>
    `${organizationPath(organizationId)}/subscriptions/`,
};
