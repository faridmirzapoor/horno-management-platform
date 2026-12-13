"use client";

import { useParams } from "next/navigation";
import { CustomerDetailView } from "@/modules/customers/views/customer-detail-view";

export function CustomerDetailClient() {
  const params = useParams<{ customerId: string }>();
  return <CustomerDetailView customerId={Number(params.customerId)} />;
}