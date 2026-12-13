import type { PaginatedResponse } from "@/core/auth/types";

export interface BillingOffer {
  id: string;
  code: string;
  name: string;
  product_id: string;
  amount_irr: number;
  currency: string;
  interval: string;
  licensed_user_limit: number;
  feature_ids: string[];
}

export type OrderStatus = "pending" | "paid" | "cancelled";

export interface BillingOrder {
  id: string;
  offer: BillingOffer;
  amount_irr: number;
  currency: string;
  status: OrderStatus;
  subscription_id: string | null;
  period_start: string | null;
  period_end: string | null;
  created_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
}

export interface BillingSubscription {
  id: string;
  product_id: string;
  offer_id: string;
  starts_at: string;
  ends_at: string;
  status: string;
}

export interface CreateBillingOrderRequest {
  offer_id: string;
  idempotency_key: string;
}

export type BillingOfferPage = PaginatedResponse<BillingOffer>;
export type BillingOrderPage = PaginatedResponse<BillingOrder>;
export type BillingSubscriptionPage = PaginatedResponse<BillingSubscription>;
