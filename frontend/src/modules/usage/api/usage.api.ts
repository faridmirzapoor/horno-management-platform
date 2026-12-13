import { api } from "@/shared/api/client";
import { usageEndpoints } from "./endpoints";
import type {
  LedgerPage,
  ProductWallet,
  ReservationPage,
} from "../types/usage";

export const usageApi = {
  wallet: (organizationId: string, productId: string) =>
    api.get<ProductWallet>(usageEndpoints.wallet(organizationId, productId)),

  ledger: (organizationId: string, productId: string, page = 1) =>
    api.get<LedgerPage>(usageEndpoints.ledger(organizationId, productId), {
      params: { page },
    }),

  reservations: (organizationId: string, productId: string, page = 1) =>
    api.get<ReservationPage>(
      usageEndpoints.reservations(organizationId, productId),
      { params: { page } },
    ),
};
