"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/components/page-header";
import { PageGuard } from "@/shared/components/page-guard";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { SaasInvitationDialog } from "../components/members/saas-invitation-dialog";
import { MembershipAccessDialog } from "../components/members/membership-access-dialog";
import {
  useCreateSaasInvitation,
  useRevokeSaasInvitation,
  useSaasInvitations,
  useSaasMemberships,
  useUpdateSaasMembership,
} from "../hooks/use-saas-members";
import type { CreateInvitationInput } from "../api/saas-members.api";
import type {
  InvitationCreated,
  InvitationStatus,
  Membership,
  OrganizationRole,
} from "../types/saas";

const PAGE_SIZE = 50;

const ROLE_LABELS: Record<OrganizationRole, string> = {
  owner: "مالک",
  admin: "مدیر",
  member: "عضو",
  member_manager: "مدیر اعضا",
  product_manager: "مدیر دسترسی محصول",
  auditor: "ممیز",
};

const INVITATION_STATE_LABELS: Record<InvitationStatus["state"], string> = {
  accepted: "پذیرفته‌شده",
  revoked: "لغوشده",
  expired: "منقضی",
  pending: "در انتظار",
};

const DELIVERY_LABELS: Record<InvitationStatus["delivery_status"], string> = {
  manual: "لینک دستی",
  queued: "در صف ارسال",
  sent: "ارسال‌شده",
  failed: "ناموفق",
  cancelled: "لغوشده",
};

export function MembersView() {
  const {
    can,
    isLoading: authLoading,
    orgId,
    user,
  } = useAuth();
  const canRead = can(PERMS.memberRead);
  const canInvite = can(PERMS.memberInvite);
  const canManage = can(PERMS.memberManage);
  const canManageAccess = can(PERMS.accessManage);
  const [memberPage, setMemberPage] = useState(1);
  const [invitationPage, setInvitationPage] = useState(1);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invitationResult, setInvitationResult] =
    useState<InvitationCreated | null>(null);
  const [accessMember, setAccessMember] = useState<Membership | null>(null);
  const [suspending, setSuspending] = useState<Membership | null>(null);
  const [revoking, setRevoking] = useState<InvitationStatus | null>(null);

  const membersQuery = useSaasMemberships(
    orgId && canRead ? orgId : null,
    memberPage,
  );
  const invitationsQuery = useSaasInvitations(
    orgId && canInvite ? orgId : null,
    invitationPage,
  );
  const createInvitation = useCreateSaasInvitation();
  const revokeInvitation = useRevokeSaasInvitation();
  const updateMembership = useUpdateSaasMembership();

  if (authLoading) return <PageSkeleton variant="table" count={5} />;

  if (!orgId) {
    return (
      <div className="space-y-3 rounded-xl border p-6 text-center">
        <h1 className="text-lg font-semibold">سازمانی انتخاب نشده است</h1>
        <p className="text-sm text-muted-foreground">
          برای مدیریت اعضا ابتدا یک سازمان ایجاد یا انتخاب کنید.
        </p>
        <Button asChild>
          <Link href="/dashboard/settings/organization">مدیریت سازمان‌ها</Link>
        </Button>
      </div>
    );
  }

  if (!canRead) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        مجوز مشاهدهٔ اعضای سازمان را ندارید.
      </div>
    );
  }

  const members = membersQuery.data?.results ?? [];
  const invitations = invitationsQuery.data?.results ?? [];
  const invitationError = invitationsQuery.error;

  const handleCreateInvitation = (input: CreateInvitationInput) => {
    createInvitation.mutate(
      { organizationId: orgId, input },
      { onSuccess: setInvitationResult },
    );
  };

  const handleSuspend = () => {
    if (!suspending) return;
    updateMembership.mutate(
      {
        organizationId: orgId,
        membershipId: suspending.id,
        input: { role: suspending.role, is_active: false },
      },
      { onSuccess: () => setSuspending(null) },
    );
  };

  const handleRevoke = () => {
    if (!revoking) return;
    revokeInvitation.mutate(
      { organizationId: orgId, invitationId: revoking.id },
      { onSuccess: () => setRevoking(null) },
    );
  };

  const createError =
    createInvitation.error instanceof ApiError
      ? createInvitation.error.message
      : createInvitation.error instanceof Error
        ? createInvitation.error.message
        : null;

  return (
    <PageGuard
      isPending={membersQuery.isPending}
      error={membersQuery.error}
      onRetry={() => void membersQuery.refetch()}
      forbiddenBack="/dashboard"
      loadingFallback={<PageSkeleton variant="table" count={5} />}
    >
      <div className="space-y-6">
        <PageHeader
          title="اعضای سازمان"
          description="مدیریت عضویت‌ها، دعوت‌ها و دسترسی‌های سازمان."
          actions={
            canInvite ? (
              <Button
                onClick={() => {
                  createInvitation.reset();
                  setInvitationResult(null);
                  setInviteOpen(true);
                }}
              >
                دعوت عضو
              </Button>
            ) : null
          }
        />

        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-semibold">عضویت‌ها</h2>
              <p className="text-xs text-muted-foreground">
                API فقط شناسهٔ کاربر را در فهرست اعضا برمی‌گرداند.
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              {membersQuery.data?.count ?? 0} عضویت
            </span>
          </div>

          {members.length === 0 ? (
            <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
              عضوی در این صفحه نیست.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table dir="rtl" className="w-full min-w-[640px] text-sm text-right">
                <thead className="bg-muted/40 text-start">
                  <tr>
                    <th className="px-4 py-3 text-right font-medium">شناسه کاربر</th>
                    <th className="px-4 py-3 text-right font-medium">نقش پایه</th>
                    <th className="px-4 py-3 text-right font-medium">وضعیت</th>
                    <th className="px-4 py-3 text-right font-medium">تاریخ عضویت</th>
                    <th className="px-4 py-3 text-left font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {members.map((membership) => {
                    const isSelf = membership.user_id === user?.id;
                    const isOwner = membership.role === "owner";
                    return (
                      <tr key={membership.id}>
                        <td
                          className="max-w-64 break-all px-4 py-3 text-right font-mono text-xs"
                        >
                          <span dir="ltr" className="inline-block">{membership.user_id}</span>
                          {isSelf && (
                            <span className="ms-2 font-sans text-muted-foreground">
                              (شما)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {ROLE_LABELS[membership.role]}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              membership.is_active
                                ? "rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-700"
                                : "rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                            }
                          >
                            {membership.is_active ? "فعال" : "غیرفعال"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(membership.created_at).toLocaleDateString(
                            "fa-IR",
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            {canManageAccess && !isSelf && !isOwner && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setAccessMember(membership)}
                              >
                                دسترسی
                              </Button>
                            )}
                            {canManage &&
                              membership.is_active &&
                              !isSelf &&
                              !isOwner && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-destructive"
                                  onClick={() => {
                                    updateMembership.reset();
                                    setSuspending(membership);
                                  }}
                                >
                                  تعلیق
                                </Button>
                              )}
                            {!membership.is_active && canManage && (
                              <span className="self-center text-xs text-muted-foreground">
                                بازفعال‌سازی با دعوت جدید انجام می‌شود
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={memberPage}
            count={membersQuery.data?.count ?? 0}
            onChange={setMemberPage}
          />
        </section>

        {canInvite && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-semibold">دعوت‌ها</h2>
                <p className="text-xs text-muted-foreground">
                  لینک محرمانه فقط هنگام ساخت دعوت نمایش داده می‌شود.
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {invitationsQuery.data?.count ?? 0} دعوت
              </span>
            </div>

            {invitationsQuery.isPending ? (
              <PageSkeleton variant="table" count={3} />
            ) : invitationError ? (
              <InlineError
                error={invitationError}
                onRetry={() => void invitationsQuery.refetch()}
              />
            ) : invitations.length === 0 ? (
              <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
                دعوتی ثبت نشده است.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full min-w-[700px] text-sm">
                  <thead className="bg-muted/40 text-start">
                    <tr>
                      <th className="px-4 py-3 font-medium">مخاطب</th>
                      <th className="px-4 py-3 font-medium">وضعیت</th>
                      <th className="px-4 py-3 font-medium">ارسال</th>
                      <th className="px-4 py-3 font-medium">انقضا</th>
                      <th className="px-4 py-3 text-end font-medium">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {invitations.map((invitation) => (
                      <tr key={invitation.id}>
                        <td className="px-4 py-3">
                          {invitation.invited_email ||
                            (invitation.kind === "link"
                              ? "لینک قابل انتقال"
                              : invitation.invited_user_id ?? "—")}
                        </td>
                        <td className="px-4 py-3">
                          {INVITATION_STATE_LABELS[invitation.state]}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {DELIVERY_LABELS[invitation.delivery_status]}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(invitation.expires_at).toLocaleDateString(
                            "fa-IR",
                          )}
                        </td>
                        <td className="px-4 py-3 text-end">
                          {invitation.state === "pending" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive"
                              onClick={() => {
                                revokeInvitation.reset();
                                setRevoking(invitation);
                              }}
                            >
                              لغو دعوت
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination
              page={invitationPage}
              count={invitationsQuery.data?.count ?? 0}
              onChange={setInvitationPage}
            />
          </section>
        )}

        {inviteOpen && (
          <SaasInvitationDialog
            open={inviteOpen}
            onOpenChange={(open) => {
              setInviteOpen(open);
              if (!open) {
                setInvitationResult(null);
                createInvitation.reset();
              }
            }}
            onSubmit={handleCreateInvitation}
            isSubmitting={createInvitation.isPending}
            errorMessage={createError}
            result={invitationResult}
          />
        )}

        <MembershipAccessDialog
          open={!!accessMember}
          onOpenChange={(open) => {
            if (!open) setAccessMember(null);
          }}
          organizationId={orgId}
          membership={accessMember}
        />

        <ConfirmDeleteDialog
          open={!!suspending}
          onOpenChange={(open) => {
            if (!open) setSuspending(null);
          }}
          title="تعلیق عضویت"
          description="دسترسی این عضو به سازمان قطع می‌شود. برای بازفعال‌سازی، باید دعوت جدیدی پذیرفته شود."
          confirmLabel="تعلیق عضویت"
          onConfirm={handleSuspend}
          isPending={updateMembership.isPending}
          errorMessage={mutationError(updateMembership.error)}
        />

        <ConfirmDeleteDialog
          open={!!revoking}
          onOpenChange={(open) => {
            if (!open) setRevoking(null);
          }}
          title="لغو دعوت"
          description="در صورت لغو، لینک دعوت دیگر قابل استفاده نخواهد بود."
          confirmLabel="لغو دعوت"
          onConfirm={handleRevoke}
          isPending={revokeInvitation.isPending}
          errorMessage={mutationError(revokeInvitation.error)}
        />
      </div>
    </PageGuard>
  );
}

function Pagination({
  page,
  count,
  onChange,
}: {
  page: number;
  count: number;
  onChange: (page: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE));
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-between text-sm">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        قبلی
      </Button>
      <span className="text-muted-foreground">
        صفحهٔ {page} از {pageCount}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        بعدی
      </Button>
    </div>
  );
}

function InlineError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 p-4">
      <p className="text-sm text-destructive">
        {error instanceof Error ? error.message : "دریافت اطلاعات ناموفق بود."}
      </p>
      <Button size="sm" variant="outline" onClick={onRetry}>
        تلاش مجدد
      </Button>
    </div>
  );
}

function mutationError(error: unknown) {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return null;
}
