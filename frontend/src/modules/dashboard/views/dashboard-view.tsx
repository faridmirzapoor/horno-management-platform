"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  KeyRound,
  MailPlus,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { NAV_ITEMS } from "@/layouts/nav-items";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { useOrganizationSections } from "@/modules/entitlements/hooks/use-entitlements";
import type { OrganizationRole } from "@/modules/organizations/types/saas";
import {
  BarChart,
  ChartCard,
  DonutChart,
  OverviewStatCard,
  type ChartDatum,
} from "../components/overview-charts";
import { useDashboardInvitations, useDashboardMemberships } from "../hooks";

const ROLE_META: Record<
  OrganizationRole,
  { label: string; color: string }
> = {
  owner: { label: "مالک", color: "#7c3aed" },
  admin: { label: "مدیر", color: "#2563eb" },
  member_manager: { label: "مدیر اعضا", color: "#0ea5e9" },
  product_manager: { label: "مدیر محصول", color: "#8b5cf6" },
  auditor: { label: "ممیز", color: "#f59e0b" },
  member: { label: "عضو", color: "#10b981" },
};

const ROLE_ORDER: OrganizationRole[] = [
  "owner",
  "admin",
  "member_manager",
  "product_manager",
  "auditor",
  "member",
];

export function DashboardView() {
  const {
    can,
    organization,
    organizations,
    orgId,
    isOwner,
    user,
    isLoading: authLoading,
  } = useAuth();

  const canReadMembers = can(PERMS.memberRead);
  const canInvite = can(PERMS.memberInvite);
  const canViewSections = can(PERMS.sectionsView);

  const membersQuery = useDashboardMemberships(orgId, canReadMembers);
  const invitationsQuery = useDashboardInvitations(orgId, canInvite);
  const sectionsQuery = useOrganizationSections(
    orgId && canViewSections ? orgId : null,
  );

  const items = NAV_ITEMS.filter(
    (item) =>
      item.href !== "/dashboard" &&
      can(item.permission) &&
      (!item.ownerOnly || organization?.role === "owner") &&
      (!item.platformOwnerOnly || isOwner) &&
      (!item.platformServiceAccess ||
        isOwner ||
        (user?.access.platform.managed_service_ids.length ?? 0) > 0),
  );

  if (authLoading) {
    return <PageSkeleton variant="cards" count={6} />;
  }

  const members = membersQuery.data?.items ?? [];
  const invitations = invitationsQuery.data?.items ?? [];
  const sections = sectionsQuery.data ?? [];
  const memberCount = membersQuery.data?.count ?? members.length;
  const activeMembers = members.filter((member) => member.is_active).length;
  const inactiveMembers = Math.max(0, memberCount - activeMembers);
  const pendingInvitations = invitations.filter(
    (invitation) => invitation.state === "pending",
  ).length;
  const licensedProducts = sections.filter((section) => section.licensed).length;
  const hasOrganization = !!orgId && !!organization;

  const roleData: ChartDatum[] = ROLE_ORDER.map((role) => ({
    key: role,
    label: ROLE_META[role].label,
    value: members.filter((member) => member.role === role).length,
    color: ROLE_META[role].color,
  })).filter((item) => item.value > 0);

  const membershipStatusData: ChartDatum[] = [
    {
      key: "active",
      label: "فعال",
      value: activeMembers,
      color: "#10b981",
    },
    {
      key: "inactive",
      label: "غیرفعال",
      value: inactiveMembers,
      color: "#94a3b8",
    },
  ];

  const invitationData: ChartDatum[] = [
    {
      key: "pending",
      label: "در انتظار",
      value: invitations.filter((item) => item.state === "pending").length,
      color: "#f59e0b",
    },
    {
      key: "accepted",
      label: "پذیرفته‌شده",
      value: invitations.filter((item) => item.state === "accepted").length,
      color: "#10b981",
    },
    {
      key: "revoked",
      label: "لغوشده",
      value: invitations.filter((item) => item.state === "revoked").length,
      color: "#ef4444",
    },
    {
      key: "expired",
      label: "منقضی",
      value: invitations.filter((item) => item.state === "expired").length,
      color: "#94a3b8",
    },
  ];

  const productData: ChartDatum[] = [
    {
      key: "licensed",
      label: "دارای مجوز",
      value: licensedProducts,
      color: "#10b981",
    },
    {
      key: "unlicensed",
      label: "بدون مجوز",
      value: Math.max(0, sections.length - licensedProducts),
      color: "#94a3b8",
    },
  ];

  const roleLabel = organization
    ? ROLE_META[organization.role as OrganizationRole]?.label ??
      organization.role
    : "—";

  return (
    <div className="space-y-6">
      <PageHeader
        title="داشبورد"
        description="نمای کلی سازمان، اعضا، دعوت‌ها و محصولات در یک نگاه."
      />

      {!hasOrganization && (
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="font-semibold">سازمانی انتخاب نشده است</p>
          <p className="mt-1 text-sm text-muted-foreground">
            برای مشاهدهٔ خلاصهٔ اطلاعات ابتدا یک سازمان ایجاد یا انتخاب کنید.
          </p>
          <Button asChild className="mt-4" variant="outline">
            <Link href="/dashboard/settings/organization">مدیریت سازمان‌ها</Link>
          </Button>
        </div>
      )}

      {hasOrganization && (
        <>
          <section
            aria-label="خلاصهٔ اطلاعات سازمان"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
          >
            <OverviewStatCard
              label="سازمان‌های من"
              value={organizations.length}
              hint="سازمان‌های فعال شما"
              icon={Building2}
              tone="blue"
            />
            <OverviewStatCard
              label="نقش شما"
              value={roleLabel}
              hint={organization?.name}
              icon={ShieldCheck}
              tone="violet"
            />
            {canReadMembers && (
              <>
                <OverviewStatCard
                  label="اعضای سازمان"
                  value={membersQuery.isPending ? "…" : memberCount}
                  hint={
                    membersQuery.isPending
                      ? "در حال دریافت اطلاعات"
                      : `${activeMembers} فعال · ${inactiveMembers} غیرفعال`
                  }
                  icon={Users}
                  tone="blue"
                />
                <OverviewStatCard
                  label="اعضای فعال"
                  value={membersQuery.isPending ? "…" : activeMembers}
                  hint={`${memberCount} عضو در مجموع`}
                  icon={UserCheck}
                  tone="emerald"
                />
              </>
            )}
            {canInvite && (
              <OverviewStatCard
                label="دعوت‌های در انتظار"
                value={invitationsQuery.isPending ? "…" : pendingInvitations}
                hint={`${invitations.length} دعوت ثبت‌شده`}
                icon={MailPlus}
                tone="amber"
              />
            )}
            {canViewSections && (
              <OverviewStatCard
                label="محصولات دارای مجوز"
                value={sectionsQuery.isPending ? "…" : licensedProducts}
                hint={`از ${sections.length} محصول سازمان`}
                icon={KeyRound}
                tone="emerald"
              />
            )}
          </section>

          {(canReadMembers || canInvite || canViewSections) && (
            <section
              aria-label="نمودارهای خلاصهٔ سازمان"
              className="grid gap-4 lg:grid-cols-2"
            >
              {canReadMembers && (
                <>
                  <ChartCard
                    title="توزیع نقش‌های اعضا"
                    description="سهم هر نقش از اعضای سازمان"
                    icon={Users}
                    isLoading={membersQuery.isPending}
                    error={membersQuery.error}
                    onRetry={() => void membersQuery.refetch()}
                    isEmpty={members.length === 0}
                    emptyText="هنوز عضوی برای نمایش نقش‌ها وجود ندارد."
                  >
                    <DonutChart data={roleData} centerLabel="عضو" />
                  </ChartCard>
                  <ChartCard
                    title="وضعیت عضویت‌ها"
                    description="اعضای فعال و غیرفعال سازمان"
                    icon={UserCheck}
                    isLoading={membersQuery.isPending}
                    error={membersQuery.error}
                    onRetry={() => void membersQuery.refetch()}
                    isEmpty={members.length === 0}
                    emptyText="هنوز عضویتی ثبت نشده است."
                  >
                    <BarChart data={membershipStatusData} />
                  </ChartCard>
                </>
              )}

              {canInvite && (
                <ChartCard
                  title="وضعیت دعوت‌ها"
                  description="دعوت‌های در انتظار، پذیرفته‌شده و منقضی"
                  icon={MailPlus}
                  isLoading={invitationsQuery.isPending}
                  error={invitationsQuery.error}
                  onRetry={() => void invitationsQuery.refetch()}
                  isEmpty={invitations.length === 0}
                  emptyText="هنوز دعوتی برای این سازمان ثبت نشده است."
                >
                  <BarChart data={invitationData} />
                </ChartCard>
              )}

              {canViewSections && (
                <ChartCard
                  title="مجوز محصولات سازمان"
                  description="تعداد محصولات دارای مجوز تجاری"
                  icon={KeyRound}
                  isLoading={sectionsQuery.isPending}
                  error={sectionsQuery.error}
                  onRetry={() => void sectionsQuery.refetch()}
                  isEmpty={sections.length === 0}
                  emptyText="محصولی برای این سازمان ثبت نشده است."
                >
                  <DonutChart data={productData} centerLabel="محصول" />
                </ChartCard>
              )}
            </section>
          )}
        </>
      )}

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold">دسترسی سریع</h2>
          <p className="text-xs text-muted-foreground">
            بخش‌های پلتفرم و امکانات مجاز سازمان شما.
          </p>
        </div>
        <nav
          aria-label="بخش‌های پلتفرم"
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        >
          {items.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex min-h-24 items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="flex-1 font-medium">{label}</span>
              <ArrowLeft
                className="size-4 text-muted-foreground transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>
      </section>
    </div>
  );
}
