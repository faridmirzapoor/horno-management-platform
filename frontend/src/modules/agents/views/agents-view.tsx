"use client";

import { useQuery } from "@tanstack/react-query";
import { agentServiceApi } from "../api/agent-service.api";
import { useState } from "react";
import {
  Sparkles,
  Users,
  Settings2,
  AlertTriangle,
  Play,
} from "lucide-react";
import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { PageGuard } from "@/shared/components/page-guard";
import { EmptyState } from "@/shared/components/empty-state";
import { ApiError } from "@/shared/api/client";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { useAuth } from "@/core/auth/auth-provider";
import { useMembers } from "@/modules/organizations/hooks/use-members";
import {
  useMemberAgentStatus,
  useUpdateMemberBalance,
} from "../hooks/use-agent";
import { AgentCreditFormDialog } from "../components/agent-credit-form";
import { AgentRunDialog } from "../components/agent-run-dialog";
import type { OrganizationMembership } from "@/modules/organizations/types/membership";
import { cn } from "@/shared/lib/cn";

export function AgentsView() {
  const { can, isLoading: authLoading, isOwner } = useAuth();
  const canManage = isOwner || can(PERMS.agentManageCredits);

  const membersQuery = useMembers(
    { status: "active" },
    { enabled: !authLoading },
  );
  const updateMut = useUpdateMemberBalance();

  const [editing, setEditing] = useState<OrganizationMembership | null>(null);
  const [runningAgentName, setRunningAgentName] = useState<string | null>(null);

  const editingStatusQuery = useMemberAgentStatus(editing?.id ?? null);

  // دریافت ایجنت‌ها از سرویس
  const agentsQuery = useQuery({
    queryKey: ["agents", "list"],
    queryFn: agentServiceApi.listAgents,
    retry: false,
  });

  if (authLoading) return <PageSkeleton variant="table" count={6} />;

  const members = membersQuery.data ?? [];
  const agents = agentsQuery.data ?? [];

  return (
    <PageGuard
      isPending={membersQuery.isPending}
      error={membersQuery.error}
      onRetry={() => void membersQuery.refetch()}
      forbiddenBack="/dashboard"
      loadingFallback={<PageSkeleton variant="table" count={6} />}
    >
      <div className="space-y-8">
        <PageHeader
          title="ایجنت‌های هوش مصنوعی"
          description="اجرای ایجنت‌ها و مدیریت اعتبار اعضا"
          icon={Sparkles}
        />

        {/* لیست ایجنت‌ها */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">ایجنت‌های موجود</h2>

          {agentsQuery.isPending ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-40 w-full rounded-xl" />
              ))}
            </div>
          ) : agentsQuery.error ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
              دریافت لیست ایجنت‌ها ممکن نشد.
            </div>
          ) : agents.length === 0 ? (
            <EmptyState
              title="ایجنت‌ای یافت نشد"
              description="سرویس ایجنت هنوز هیچ ایجنتی برنگردانده است."
              icon={Sparkles}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {agents.map((agent) => (
                <div
                  key={agent.name}
                  className="flex flex-col justify-between rounded-xl border border-border/60 bg-card p-4 shadow-sm transition-all hover:border-primary/40"
                >
                  <div className="space-y-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold capitalize">{agent.name}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {agent.description}
                    </p>
                    {agent.tools.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {agent.tools.map((tool) => (
                          <span
                            key={tool}
                            className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button
                    className="mt-4 w-full gap-2"
                    onClick={() => setRunningAgentName(agent.name)}
                  >
                    <Play className="h-4 w-4" />
                    اجرای ایجنت
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <hr className="border-border/60" />

        {/* مدیریت اعتبار */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">مدیریت اعتبار اعضا</h2>
            {canManage && (
              <span className="inline-flex items-center gap-1 text-xs text-primary">
                <Settings2 className="h-3.5 w-3.5" />
                دسترسی مدیریت
              </span>
            )}
          </div>

          {members.length === 0 ? (
            <EmptyState
              title="عضوی یافت نشد"
              description="عضوی برای نمایش اعتبار وجود ندارد."
              icon={Users}
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border/60">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
                    <th className="px-4 py-3 text-start font-medium">عضو</th>
                    <th className="px-4 py-3 text-start font-medium">اعتبار</th>
                    <th className="px-4 py-3 text-start font-medium">وضعیت</th>
                    <th className="w-[100px] px-4 py-3 text-end font-medium">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <MemberAgentRow
                      key={m.id}
                      member={m}
                      canManage={canManage}
                      onEdit={() => {
                        updateMut.reset();
                        setEditing(m);
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* دیالوگ اجرا */}
        <AgentRunDialog
          agentName={runningAgentName}
          open={!!runningAgentName}
          onOpenChange={(v) => {
            if (!v) setRunningAgentName(null);
          }}
        />

        {/* دیالوگ تنظیم موجودی */}
        <AgentCreditFormDialog
          open={!!editing}
          onOpenChange={(v) => {
            if (!v) {
              setEditing(null);
              updateMut.reset();
            }
          }}
          member={
            editing
              ? {
                  membership_id: editing.id,
                  full_name: editing.user.full_name || editing.user.username,
                  username: editing.user.username,
                }
              : null
          }
          currentStatus={editingStatusQuery.data}
          onSubmit={(balance) => {
            if (!editing) return;
            updateMut.mutate(
              { membershipId: editing.id, balance },
              { onSuccess: () => setEditing(null) },
            );
          }}
          isSubmitting={updateMut.isPending}
          errorMessage={
            updateMut.error instanceof ApiError ? updateMut.error.message : null
          }
        />
      </div>
    </PageGuard>
  );
}

function MemberAgentRow({
  member,
  canManage,
  onEdit,
}: {
  member: OrganizationMembership;
  canManage: boolean;
  onEdit: () => void;
}) {
  const query = useMemberAgentStatus(member.id);
  return (
    <tr className="border-b transition-colors last:border-0 hover:bg-muted/30">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-semibold text-primary">
            {(member.user.full_name || member.user.username).charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="truncate font-medium">
              {member.user.full_name || member.user.username}
            </div>
            <div
              className="truncate text-[11px] text-muted-foreground"
              dir="ltr"
            >
              @{member.user.username}
            </div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        {query.isPending ? (
          <Skeleton className="h-5 w-16" />
        ) : query.error ? (
          <span className="text-xs text-destructive flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            خطا
          </span>
        ) : (
          <span className="text-sm font-bold tabular-nums">
            {query.data.balance}
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        {query.isPending ? (
          <Skeleton className="h-5 w-24" />
        ) : query.data ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1",
              query.data.can_use
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                : "bg-muted text-muted-foreground ring-border",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                query.data.can_use ? "bg-emerald-500" : "bg-gray-400",
              )}
            />
            {query.data.can_use ? "قابل استفاده" : "غیرقابل استفاده"}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>
      <td className="px-4 py-3 text-end">
        {canManage ? (
          <Can code={PERMS.agentManageCredits} fallback={null}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onEdit}
            >
              <Settings2 className="h-4 w-4" />
            </Button>
          </Can>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>
    </tr>
  );
}