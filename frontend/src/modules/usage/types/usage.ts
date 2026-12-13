import type { PaginatedResponse } from "@/core/auth/types";

export interface ProductWallet {
  id: string;
  product_id: string;
  balance: number;
  reserved: number;
  available: number;
  as_of: string;
}

export interface LedgerEntry {
  id: string;
  sequence: number;
  kind: "allocation" | "reservation" | "consumption" | "release" | "expiration";
  delta: number;
  balance_after: number;
  reservation_id: string | null;
  created_at: string;
}

export interface CreditReservation {
  id: string;
  amount: number;
  status: "held" | "consumed" | "released" | "expired";
  effective_status: string;
  consumed_amount: number | null;
  expires_at: string;
  created_at: string;
  closed_at: string | null;
}

export type LedgerPage = PaginatedResponse<LedgerEntry>;
export type ReservationPage = PaginatedResponse<CreditReservation>;
