"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { PageGuard } from "@/shared/components/page-guard";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { useCapacityOverview } from "../hooks/use-capacity-overview";
import { useCapacityProfiles } from "../hooks/use-capacity-profiles";
import { useUpsertCapacityProfile } from "../hooks/use-upsert-capacity-profile";
import { useTimeOffs } from "../hooks/use-time-offs";
import { useCreateTimeOff } from "../hooks/use-create-time-off";
import { useUpdateTimeOff } from "../hooks/use-update-time-off";
import { useDeleteTimeOff } from "../hooks/use-delete-time-off";
import { useTimeOffFilters } from "../hooks/use-time-off-filters";
import { CapacityOverviewCard } from "../components/capacity-overview-card";
import { MemberCapacityRow } from "../components/member-capacity-row";
import { CapacityProfileDialog } from "../components/capacity-profile-dialog";
import { TimeOffTable } from "../components/time-off-table";
import { TimeOffFormDialog } from "../components/time-off-form";
import { TimeOffFiltersBar } from "../components/time-off-filters-bar";
import type {
  MemberCapacityOverviewItem,
  MemberTimeOff,
} from "../types/capacity";
import type {
  CapacityProfileUpsertParsed,
  TimeOffCreateParsed,
  TimeOffUpdateInput,
} from "../schemas/time-off.schema";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { EmptyState } from "@/shared/components/empty-state";
import { CalendarClock } from "lucide-react";

type Tab = "overview" | "time-offs";

export function CapacityView() {
  const { can, isLoading: authLoading } = useAuth();
  const hasRead = can(PERMS.memberRead) || can(PERMS.analyticsRead);
  const [tab, setTab] = useState<Tab>("overview");

  // overview
  const overviewQuery = useCapacityOverview(undefined, {
    enabled: !authLoading && hasRead && tab === "overview",
  });
  const profilesQuery = useCapacityProfiles({
    enabled: !authLoading && hasRead,
  });
  const upsertMut = useUpsertCapacityProfile();
  const [profileMember, setProfileMember] =
    useState<MemberCapacityOverviewItem | null>(null);

  // time-offs
  const { filters, setFilters, reset } = useTimeOffFilters();
  const timeOffsQuery = useTimeOffs(filters, {
    enabled: !authLoading && hasRead && tab === "time-offs",
  });
  const createMut = useCreateTimeOff();
  const updateMut = useUpdateTimeOff();
  const deleteMut = useDeleteTimeOff();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MemberTimeOff | null>(null);
  const [deleting, setDeleting] = useState<MemberTimeOff | null>(null);

  if (authLoading) return <PageSkeleton variant="detail" />;
  if (!hasRead)
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        به ظرفیت و مرخصی دسترسی ندارید.
      </div>
    );

  // ---- handlers ----
  const openCreateTimeOff = () => {
    createMut.reset();
    updateMut.reset();
    setEditing(null);
    setFormOpen(true);
  };

  const openEditTimeOff = (t: MemberTimeOff) => {
    createMut.reset();
    updateMut.reset();
    setEditing(t);
    setFormOpen(true);
  };

  const handleCreateTimeOff = (input: TimeOffCreateParsed) => {
    createMut.mutate(input, { onSuccess: () => setFormOpen(false) });
  };

  const handleUpdateTimeOff = (input: TimeOffUpdateInput) => {
    if (!editing) return;
    updateMut.mutate(
      { id: editing.id, input },
      { onSuccess: () => setFormOpen(false) },
    );
  };

  const handleApprove = (t: MemberTimeOff) => {
    updateMut.mutate({ id: t.id, input: { status: "approved" } });
  };

  const handleReject = (t: MemberTimeOff) => {
    updateMut.mutate({ id: t.id, input: { status: "cancelled" } });
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
  };

  const handleUpsertProfile = (input: CapacityProfileUpsertParsed) => {
    if (!profileMember) return;
    upsertMut.mutate(
      { membershipId: profileMember.membership_id, input },
      { onSuccess: () => setProfileMember(null) },
    );
  };

  const overview = overviewQuery.data;
  const profiles = profilesQuery.data ?? [];
  const timeOffs = timeOffsQuery.data ?? [];
  const editingMemberProfile = profileMember
    ? profiles.find((p) => p.membership_id === profileMember.membership_id)
    : undefined;

  const submitError = createMut.error ?? updateMut.error;
  const submitErrorMessage =
    submitError instanceof ApiError ? submitError.message : null;
  const submitFieldErrors =
    submitError instanceof ApiError ? submitError.fieldErrors : undefined;

  return (
    <PageGuard
      isPending={
        tab === "overview" ? overviewQuery.isPending : timeOffsQuery.isPending
      }
      error={tab === "overview" ? overviewQuery.error : timeOffsQuery.error}
      onRetry={() => {
        if (tab === "overview") void overviewQuery.refetch();
        else void timeOffsQuery.refetch();
      }}
      forbiddenBack="/dashboard"
      loadingFallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      <div className="space-y-4">
        <PageHeader
          title="ظرفیت و مرخصی"
          description="نمای ظرفیت تیم، بار کاری و مرخصی‌ها."
          actions={
            tab === "time-offs" ? (
              <Can code={PERMS.capacityWrite}>
                <Button onClick={openCreateTimeOff}>ثبت مرخصی</Button>
              </Can>
            ) : undefined
          }
        />

        {/* تب‌ها */}
        <div className="flex gap-1 border-b">
          <button
            className={`px-3 py-2 text-sm ${
              tab === "overview"
                ? "border-b-2 border-primary font-medium"
                : "text-muted-foreground"
            }`}
            onClick={() => setTab("overview")}
          >
            نمای کلی
          </button>
          <button
            className={`px-3 py-2 text-sm ${
              tab === "time-offs"
                ? "border-b-2 border-primary font-medium"
                : "text-muted-foreground"
            }`}
            onClick={() => setTab("time-offs")}
          >
            مرخصی‌ها
          </button>
        </div>

        {tab === "overview" && (
          <div className="space-y-4">
            <CapacityOverviewCard
              data={overview}
              isLoading={overviewQuery.isPending}
            />

            <div className="space-y-3">
              {overview?.members.length === 0 ? (
                <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
                  عضوی برای نمایش وجود ندارد.
                </p>
              ) : (
                overview?.members.map((m) => (
                  <MemberCapacityRow
                    key={m.membership_id}
                    member={m}
                    onEditProfile={() => {
                      upsertMut.reset();
                      setProfileMember(m);
                    }}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {tab === "time-offs" && (
          <div className="space-y-4">
            <TimeOffFiltersBar
              filters={filters}
              onChange={setFilters}
              onReset={reset}
            />

            {timeOffs.length === 0 ? (
              <EmptyState
                title="مرخصی‌ای یافت نشد"
                description="اولین مرخصی را ثبت کنید."
                icon={CalendarClock}
              />
            ) : (
              <TimeOffTable
                items={timeOffs}
                onEdit={openEditTimeOff}
                onDelete={setDeleting}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            )}
          </div>
        )}

        {/* دیالوگ ظرفیت */}
        <CapacityProfileDialog
          open={!!profileMember}
          onOpenChange={(v) => {
            if (!v) {
              setProfileMember(null);
              upsertMut.reset();
            }
          }}
          member={profileMember}
          existingProfile={editingMemberProfile}
          onSubmit={handleUpsertProfile}
          isSubmitting={upsertMut.isPending}
          errorMessage={
            upsertMut.error instanceof ApiError ? upsertMut.error.message : null
          }
        />

        {/* فرم مرخصی */}
        <TimeOffFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          initial={editing}
          onSubmitCreate={handleCreateTimeOff}
          onSubmitUpdate={handleUpdateTimeOff}
          isSubmitting={createMut.isPending || updateMut.isPending}
          errorMessage={submitErrorMessage}
        />

        {/* حذف مرخصی */}
        <ConfirmDeleteDialog
          open={!!deleting}
          onOpenChange={(v) => {
            if (!v) {
              setDeleting(null);
              deleteMut.reset();
            }
          }}
          title={`حذف مرخصی ${deleting?.full_name ?? ""}`}
          description="این مرخصی حذف می‌شود و از ظرفیت کسر نمی‌شود. این عملیات قابل بازگشت نیست."
          onConfirm={handleDelete}
          isPending={deleteMut.isPending}
          errorMessage={
            deleteMut.error instanceof ApiError ? deleteMut.error.message : null
          }
        />
      </div>
    </PageGuard>
  );
}
