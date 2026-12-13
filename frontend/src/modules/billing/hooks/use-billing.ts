"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { billingApi } from "../api/billing.api";
import type { CreateBillingOrderRequest } from "../types/billing";

export const billingKeys = {
  all: (organizationId: string) => ["organization-billing", organizationId] as const,
  offers: (organizationId: string, page: number) =>
    [...billingKeys.all(organizationId), "offers", page] as const,
  orders: (organizationId: string, page: number) =>
    [...billingKeys.all(organizationId), "orders", page] as const,
  order: (organizationId: string, orderId: string) =>
    [...billingKeys.all(organizationId), "order", orderId] as const,
  subscriptions: (organizationId: string, page: number) =>
    [...billingKeys.all(organizationId), "subscriptions", page] as const,
};

export function useBillingOffers(organizationId: string | null, page: number) {
  return useQuery({
    queryKey: billingKeys.offers(organizationId ?? "", page),
    queryFn: () => billingApi.offers(organizationId!, page),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useBillingOrders(organizationId: string | null, page: number) {
  return useQuery({
    queryKey: billingKeys.orders(organizationId ?? "", page),
    queryFn: () => billingApi.orders(organizationId!, page),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useBillingOrder(
  organizationId: string | null,
  orderId: string | null,
) {
  return useQuery({
    queryKey: billingKeys.order(organizationId ?? "", orderId ?? ""),
    queryFn: () => billingApi.order(organizationId!, orderId!),
    enabled: !!organizationId && !!orderId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useBillingSubscriptions(
  organizationId: string | null,
  page: number,
) {
  return useQuery({
    queryKey: billingKeys.subscriptions(organizationId ?? "", page),
    queryFn: () => billingApi.subscriptions(organizationId!, page),
    enabled: !!organizationId,
    staleTime: 30_000,
    retry: false,
  });
}

export function useCreateBillingOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      body,
    }: {
      organizationId: string;
      body: CreateBillingOrderRequest;
    }) => billingApi.createOrder(organizationId, body),
    onSuccess: async (_order, { organizationId }) => {
      await queryClient.invalidateQueries({
        queryKey: billingKeys.all(organizationId),
      });
    },
  });
}

export function useCancelBillingOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      organizationId,
      orderId,
    }: {
      organizationId: string;
      orderId: string;
    }) => billingApi.cancelOrder(organizationId, orderId),
    onSuccess: async (_order, { organizationId }) => {
      await queryClient.invalidateQueries({
        queryKey: billingKeys.all(organizationId),
      });
    },
  });
}
