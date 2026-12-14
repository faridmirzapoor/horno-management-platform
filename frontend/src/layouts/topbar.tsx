"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarClock, Menu, PanelRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { billingApi } from "@/modules/billing/api/billing.api";
import { billingKeys } from "@/modules/billing/hooks/use-billing";
import type { BillingSubscription } from "@/modules/billing/types/billing";
import { useSidebar } from "@/shared/ui/sidebar";
import { Separator } from "@/shared/ui/separator";
import { NotificationBell } from "@/modules/notifications/components/notification-bell";
import { AgentCreditBadge } from "@/modules/agents/components/agent-credit-badge";
import { Button } from "@/shared/ui/button";
import { useAuth } from "@/core/auth/auth-provider";

function MenuToggle() {
  const { toggleSidebar, isMobile, openMobile, open } = useSidebar();
  const expanded = isMobile ? openMobile : open;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      aria-label="باز و بسته کردن منو"
      aria-expanded={expanded}
      className="h-9 w-9 rounded-lg text-foreground/80 hover:bg-muted hover:text-foreground"
    >
      {isMobile ? (
        <Menu className="h-5 w-5" />
      ) : (
        <PanelRight className="h-5 w-5" />
      )}
    </Button>
  );
}

export function Topbar() {
  const { organization, organizations, orgId, switchOrganization } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
      <MenuToggle />
      <Separator orientation="vertical" className="h-5" />
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold">
          {organization?.name ?? "بدون سازمان فعال"}
        </div>
        <div className="truncate text-[11px] text-muted-foreground">
          پنل مدیریت
        </div>
      </div>

      <div className="ms-auto flex items-center gap-2">
        {organizations.length > 1 ? (
          <select
            aria-label="انتخاب سازمان"
            className="h-9 max-w-40 rounded-md border bg-background px-2 text-xs sm:max-w-56 sm:text-sm"
            value={orgId ?? ""}
            onChange={(event) => switchOrganization(event.target.value)}
          >
            {organizations.map((item) => (
              <option key={item.organization_id} value={item.organization_id}>
                {item.name}
              </option>
            ))}
          </select>
        ) : organizations.length === 0 ? (
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/settings/organization">ایجاد سازمان</Link>
          </Button>
        ) : null}
        <SubscriptionBadge />
        <AgentCreditBadge />
        <NotificationBell />
      </div>
    </header>
  );
}

function SubscriptionBadge() {
  const { orgId, organization } = useAuth();
  const subscriptions = useQuery({
    queryKey: [...billingKeys.all(orgId ?? ""), "all-subscriptions"],
    queryFn: async () => {
      const result: BillingSubscription[] = [];
      let page = 1;
      let response = await billingApi.subscriptions(orgId!, page);
      result.push(...response.results);
      while (response.next) {
        response = await billingApi.subscriptions(orgId!, ++page);
        result.push(...response.results);
      }
      return result;
    },
    enabled: !!orgId && organization?.role === "owner",
    staleTime: 60_000,
    refetchInterval: 60_000,
    retry: false,
  });
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    const initial = window.setTimeout(() => setNow(Date.now()), 0);
    return () => { window.clearInterval(timer); window.clearTimeout(initial); };
  }, []);
  if (now === null) return null;
  const nextEnd = subscriptions.data?.filter((item) => item.status === "active" && new Date(item.starts_at).getTime() <= now && new Date(item.ends_at).getTime() > now).reduce<number | null>((nearest, item) => {
    const end = new Date(item.ends_at).getTime();
    return nearest === null || end < nearest ? end : nearest;
  }, null);
  if (nextEnd == null) return null;
  const days = Math.ceil((nextEnd - now) / 86_400_000);
  return <Button asChild size="sm" variant="outline" className="gap-1.5 text-xs"><a href="/dashboard/billing#subscriptions" title="زمان باقی‌مانده تا نزدیک‌ترین پایان اشتراک"><CalendarClock className="size-4" /><span>{days.toLocaleString("fa-IR")} روز تا پایان اشتراک</span></a></Button>;
}
