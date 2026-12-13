"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { CustomerStatusBadge } from "./customer-status-badge";
import { CustomerPortalBadge } from "./customer-portal-badge";
import type { Customer } from "../../types/customer";
import { Mail, Phone } from "lucide-react";

export function CustomerCard({ customer }: { customer: Customer }) {
  const initials =
    customer.name
      .split(" ")
      .map((w) => w.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "؟";

  return (
    <Link href={`/dashboard/customers/${customer.id}`} className="block">
      <Card className="h-full transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <CardHeader className="flex flex-row items-start gap-3 space-y-0 p-4 pb-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-sm font-bold text-primary">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="line-clamp-1 text-base font-semibold">
                {customer.name}
              </h3>
              <CustomerStatusBadge isActive={customer.is_active} />
            </div>
            {customer.company_name && (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                {customer.company_name}
              </p>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-1.5 p-4 pt-2 text-xs text-muted-foreground">
          {customer.phone && (
            <div className="flex items-center gap-1.5" dir="ltr">
              <Phone className="h-3 w-3 shrink-0" />
              <span className="truncate">{customer.phone}</span>
            </div>
          )}
          {customer.email && (
            <div className="flex items-center gap-1.5" dir="ltr">
              <Mail className="h-3 w-3 shrink-0" />
              <span className="truncate">{customer.email}</span>
            </div>
          )}
          {!customer.phone && !customer.email && (
            <span className="text-muted-foreground/70">
              اطلاعات تماس ثبت نشده
            </span>
          )}
          {customer.portal_enabled && (
            <div className="mt-1">
              <CustomerPortalBadge enabled={customer.portal_enabled} size="sm" />
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}