import { api } from "@/shared/api/client";
import { billingEndpoints } from "./endpoints";
import type {
  BillingOfferPage,
  BillingOrder,
  BillingOrderPage,
  BillingSubscriptionPage,
  CreateBillingOrderRequest,
} from "../types/billing";

export const billingApi = {
  offers: (organizationId: string, page = 1) =>
    api.get<BillingOfferPage>(billingEndpoints.offers(organizationId), {
      params: { page },
    }),

  orders: (organizationId: string, page = 1) =>
    api.get<BillingOrderPage>(billingEndpoints.orders(organizationId), {
      params: { page },
    }),

  order: (organizationId: string, orderId: string) =>
    api.get<BillingOrder>(billingEndpoints.order(organizationId, orderId)),

  createOrder: (
    organizationId: string,
    body: CreateBillingOrderRequest,
  ) => api.post<BillingOrder>(billingEndpoints.orders(organizationId), body),

  cancelOrder: (organizationId: string, orderId: string) =>
    api.post<BillingOrder>(
      billingEndpoints.cancelOrder(organizationId, orderId),
    ),

  subscriptions: (organizationId: string, page = 1) =>
    api.get<BillingSubscriptionPage>(
      billingEndpoints.subscriptions(organizationId),
      { params: { page } },
    ),
};
