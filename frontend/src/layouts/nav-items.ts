import {
  LayoutDashboard,
  Settings,
  Shield,
  Users,
  Bell,
  Megaphone,
  PackageOpen,
  KeyRound,
  Wallet,
  CreditCard,
  ScrollText,
  Landmark,
  type LucideIcon,
} from "lucide-react";
import { PERMS } from "@/core/auth/permissions";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
  /** برای نمایش بج تعداد (مثل اعلان‌های خوانده‌نشده) */
  badgeKey?: "unread_notifications";
  ownerOnly?: boolean;
  platformOwnerOnly?: boolean;
  platformServiceAccess?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "داشبورد", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "اعلان‌ها",
    href: "/dashboard/notifications",
    icon: Bell,
    badgeKey: "unread_notifications",
  },
  {
    label: "اعلان‌های پلتفرم",
    href: "/dashboard/notifications/platform",
    icon: Megaphone,
    platformServiceAccess: true,
  },
  {
    label: "اعضا و دعوت‌ها",
    href: "/dashboard/settings/members",
    icon: Users,
    permission: PERMS.memberRead,
  },
  {
    label: "سطوح دسترسی",
    href: "/dashboard/settings/roles",
    icon: Shield,
    permission: PERMS.accessManage,
  },
  {
    label: "کاتالوگ محصولات",
    href: "/dashboard/catalog",
    icon: PackageOpen,
  },
  {
    label: "مجوزهای تجاری",
    href: "/dashboard/entitlements",
    icon: KeyRound,
  },
  {
    label: "اعتبار مصرف",
    href: "/dashboard/usage",
    icon: Wallet,
    ownerOnly: true,
  },
  {
    label: "اشتراک و سفارش‌ها",
    href: "/dashboard/billing",
    icon: CreditCard,
    ownerOnly: true,
  },
  {
    label: "تاریخچهٔ audit",
    href: "/dashboard/audit",
    icon: ScrollText,
    permission: PERMS.auditView,
  },
  {
    label: "حاکمیت پلتفرم",
    href: "/dashboard/governance",
    icon: Landmark,
    platformOwnerOnly: true,
  },
  {
    label: "تنظیمات",
    href: "/dashboard/settings/organization",
    icon: Settings,
  },
];