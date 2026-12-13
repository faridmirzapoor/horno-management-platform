"use client";

import Link from "next/link";
import { Menu, PanelRight } from "lucide-react";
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
        <AgentCreditBadge />
        <NotificationBell />
      </div>
    </header>
  );
}
