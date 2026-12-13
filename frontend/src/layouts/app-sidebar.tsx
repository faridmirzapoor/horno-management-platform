"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/shared/ui/sidebar";
import { SidebarBrand, SidebarUserMenu } from "./sidebar";
import { SidebarNav } from "./sidebar-nav";

export function AppSidebar() {
  return (
    <Sidebar
      side="right"
      collapsible="icon"
      className="border-s-0 [&>[data-sidebar=sidebar]]:bg-gradient-to-b [&>[data-sidebar=sidebar]]:from-sidebar [&>[data-sidebar=sidebar]]:to-sidebar/95"
    >
      <SidebarHeader className="border-b border-sidebar-border/60 pb-3">
        <SidebarBrand />
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        <SidebarNav />
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/60 pt-3">
        <SidebarUserMenu />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}