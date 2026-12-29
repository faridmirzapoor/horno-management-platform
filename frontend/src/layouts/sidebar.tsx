"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  ChevronsUpDown,
  LogOut,
  User,
} from "lucide-react";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/ui/sidebar";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { useAuth } from "@/core/auth/auth-provider";

export function SidebarBrand() {
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          asChild
          className="h-12 hover:bg-transparent active:bg-transparent"
        >
          <Link
            href="/dashboard"
            onClick={() => isMobile && setOpenMobile(false)}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-base font-extrabold text-primary-foreground ring-1 ring-primary/20">
              ه
            </span>
            <div className="grid flex-1 text-start leading-tight">
              <span className="text-base font-extrabold tracking-tight">
                سامانه مدیریتی هورنو
              </span>
              <span className="text-[11px] text-muted-foreground">
                مدیریت پروژه
              </span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function SidebarUserMenu() {
  const { isMobile } = useSidebar();
  const router = useRouter();
  const { user, organization, organizations, switchOrganization, logout } =
    useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  if (!user) return null;

  async function handleLogout() {
    setLogoutError(null);
    try {
      await logout();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "خروج از حساب انجام نشد.",
      );
    }
  }

  const initials =
    ((user.first_name?.[0] ?? "") + (user.last_name?.[0] ?? "")).trim() ||
    user.username?.[0]?.toUpperCase() ||
    "؟";

  const roleLabel = organization
    ? organization.is_owner
      ? "مالک سازمان"
      : organization.role
    : "بدون سازمان";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="h-12 rounded-xl border border-transparent hover:bg-sidebar-accent data-[state=open]:bg-sidebar-accent"
            >
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-start leading-tight">
                <span className="truncate text-sm font-semibold">
                  {user.full_name || user.username}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {roleLabel}
                </span>
              </div>
              <ChevronsUpDown className="ms-auto size-4 shrink-0 text-muted-foreground" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="top" align="end" className="w-64">
            <DropdownMenuLabel className="flex items-center gap-2">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 text-start">
                <div className="truncate text-sm font-semibold">
                  {user.full_name || user.username}
                </div>
                <div
                  className="truncate text-xs font-normal text-muted-foreground"
                  dir="ltr"
                >
                  {user.username}
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link
                href="/dashboard/profile"
                onClick={() => isMobile && undefined}
              >
                <User className="me-2 h-4 w-4" />
                پروفایل من
              </Link>
            </DropdownMenuItem>

            {organizations.length > 1 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  تغییر سازمان
                </DropdownMenuLabel>
                {organizations.map((o) => (
                  <DropdownMenuItem
                    key={o.organization_id}
                    onClick={() => {
                      switchOrganization(o.organization_id);
                      router.refresh();
                    }}
                  >
                    <Building2 className="me-2 h-4 w-4" />
                    <span className="flex-1 truncate text-start">{o.name}</span>
                    {o.organization_id === organization?.organization_id && (
                      <Check className="ms-2 h-4 w-4 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => void handleLogout()}
            >
              <LogOut className="me-2 h-4 w-4" />
              خروج از حساب
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
      {logoutError && (
        <SidebarMenuItem>
          <p role="alert" className="px-2 text-xs text-destructive">
            {logoutError}
          </p>
        </SidebarMenuItem>
      )}
    </SidebarMenu>
  );
}