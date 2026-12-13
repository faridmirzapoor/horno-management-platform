"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/ui/sidebar";
import { cn } from "@/shared/lib/cn";
import { NAV_ITEMS } from "./nav-items";
import { useAuth } from "@/core/auth/auth-provider";
import { SidebarNotificationBadge } from "@/modules/notifications/components/sidebar-notification-badge";

export function SidebarNav() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const { can, organization, isOwner, user } = useAuth();

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:p-0">
      <SidebarGroupLabel className="mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/70">
        منوی اصلی
      </SidebarGroupLabel>

      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {NAV_ITEMS.filter(
            (item) =>
              can(item.permission) &&
              (!item.ownerOnly || organization?.role === "owner") &&
              (!item.platformOwnerOnly || isOwner) &&
              (!item.platformServiceAccess ||
                isOwner ||
                (user?.access.platform.managed_service_ids.length ?? 0) > 0),
          ).map(
            ({ label, href, icon: Icon, badgeKey }) => {
              // تطبیق دقیق مسیر، بدون مشکل پیشوندهای مشابه
              const active =
                href === "/dashboard"
                  ? pathname === href
                  : pathname === href || pathname.startsWith(`${href}/`);

              return (
                <SidebarMenuItem key={href}>
                  <Link
                    href={href}
                    title={label}
                    aria-current={active ? "page" : undefined}
                    onClick={() => isMobile && setOpenMobile(false)}
                    className={cn(
                      "group/nav relative flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition-all duration-200",
                      "focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                      "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0",
                      active
                        ? "bg-primary/10 font-semibold text-primary"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute end-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-s-full bg-primary transition-opacity duration-200",
                        "group-data-[collapsible=icon]:hidden",
                        active ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <Icon
                      className={cn(
                        "size-[18px] shrink-0 transition-transform duration-200 group-hover/nav:scale-110",
                        active && "text-primary",
                      )}
                    />
                    <span className="truncate group-data-[collapsible=icon]:hidden">
                      {label}
                    </span>

                    {/* نمایش بج اعلان‌ها */}
                    {badgeKey === "unread_notifications" && (
                      <SidebarNotificationBadge />
                    )}
                  </Link>
                </SidebarMenuItem>
              );
            },
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}