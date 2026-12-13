"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { Can } from "@/core/auth/require-permission";
import { useAuth } from "@/core/auth/auth-provider";
import { PageGuard } from "@/shared/components/page-guard";
import { PROJECT_PERMS } from "../../permissions";
import { useTasks } from "../../hooks/tasks/use-tasks";
import { useKanbanFilters } from "../../hooks/use-task-filters";
import { useTransitionTask } from "../../hooks/tasks/use-transition-task";
import { useProjectMembers } from "../../hooks/projects/use-project";
import { groupTasksByStatus } from "../../utils/group-tasks-by-status";
import { KANBAN_COLUMNS } from "../../constants";
import { KanbanColumn } from "./kanban-column";
import { KanbanFiltersBar } from "./kanban-filters";
import { BoardSkeleton } from "./board-skeleton";
import { TaskCard } from "../task/task-card";
import { canTransition } from "../../types/task";
import type { Task, TaskStatus } from "../../types/task";
import { ApiError } from "@/shared/api/client";
import { cn } from "@/shared/lib/cn";

interface Props {
  /** undefined → کانبان سراسری */
  projectId?: number;
  /** در کانبان سراسری true */
  showProjectFilter?: boolean;
}

type SwimlaneMode = "none" | "assignee";

export function KanbanBoard({ projectId, showProjectFilter }: Props) {
  const { can, isLoading: authLoading } = useAuth();
  const hasRead = can(PROJECT_PERMS.taskRead) || can(PROJECT_PERMS.taskReadAll);
  const hasWrite =
    can(PROJECT_PERMS.taskWrite) || can(PROJECT_PERMS.taskWriteAll);
  const { filters, setFilters, reset, hasActiveFilters, searchInput } =
    useKanbanFilters();
  const [swimlane, setSwimlane] = useState<SwimlaneMode>("none");
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const tasksQuery = useTasks(projectId, filters, {
    enabled: !authLoading && hasRead,
  });

  const membersQuery = useProjectMembers(projectId ?? null);
  const transitionMut = useTransitionTask(projectId);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  if (authLoading) return <BoardSkeleton />;
  if (!hasRead) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        به تسک‌ها دسترسی ندارید.
      </div>
    );
  }

  const handleDragStart = (e: DragStartEvent) => {
    const task = e.active.data.current?.task as Task | undefined;
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveTask(null);
    const task = e.active.data.current?.task as Task | undefined;
    const toStatus = e.over?.data.current?.status as TaskStatus | undefined;
    if (!task || !toStatus) return;
    if (task.status === toStatus) return;

    // اگر گذار مجاز نبود، کاری نکن (rollback خودکار است چون کش تغییر نکرده)
    if (!canTransition(task.status, toStatus)) {
      // می‌توانی toast بدهی؛ فعلاً ساکت
      return;
    }

    // optimistic: در کش، وضعیت تسک را عوض کن
    // (با invalidate بعد از موفقیت، دوباره از سرور می‌آید)
    transitionMut.mutate(
      { taskId: task.id, status: toStatus },
      {
        onError: (err) => {
          // ۴۰۰ → rollback خودکار (چون کش invalidate نمی‌شود و optimistic نداریم)
          // فقط لاگ
          if (err instanceof ApiError) {
            console.warn("transition failed:", err.message);
          }
        },
      },
    );
  };

  const tasks = tasksQuery.data ?? [];
  const members = membersQuery.data ?? [];

  return (
    <PageGuard
      isPending={tasksQuery.isPending}
      error={tasksQuery.error}
      onRetry={() => void tasksQuery.refetch()}
      forbiddenBack={
        projectId ? `/dashboard/projects/${projectId}` : "/dashboard"
      }
      loadingFallback={<BoardSkeleton />}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <KanbanFiltersBar
            filters={filters}
            onChange={setFilters}
            onReset={reset}
            hasActiveFilters={hasActiveFilters}
            showProjectFilter={showProjectFilter}
            projectId={projectId}
            searchInput={searchInput}
          />
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">نمایش:</span>
            <select
              className="h-8 rounded-md border bg-background px-2 text-xs"
              value={swimlane}
              onChange={(e) => setSwimlane(e.target.value as SwimlaneMode)}
            >
              <option value="none">ستونی</option>
              <option value="assignee">به تفکیک نفرات</option>
            </select>
          </div>
        </div>

        {transitionMut.error instanceof ApiError && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">
            تغییر وضعیت ممکن نشد: {transitionMut.error.message}
          </div>
        )}

        {tasks.length === 0 ? (
          <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
            تسکی با این فیلترها یافت نشد.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveTask(null)}
          >
            {swimlane === "none" ? (
              <StandardBoard
                tasks={tasks}
                projectId={projectId}
                showProject={!projectId}
                canDrag={hasWrite}
              />
            ) : (
              <SwimlaneBoard
                tasks={tasks}
                members={members}
                projectId={projectId}
                showProject={!projectId}
                canDrag={hasWrite}
              />
            )}

            <DragOverlay dropAnimation={null}>
              {activeTask ? (
                <div className="w-72 opacity-90">
                  <TaskCard task={activeTask} showProject={!projectId} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>
    </PageGuard>
  );
}

// -------- برد استاندارد (۵ ستون) --------
function StandardBoard({
  tasks,
  projectId,
  showProject,
  canDrag,
}: {
  tasks: Task[];
  projectId?: number;
  showProject: boolean;
  canDrag: boolean;
}) {
  const grouped = groupTasksByStatus(tasks);
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {KANBAN_COLUMNS.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={grouped[status]}
          showProject={showProject}
          taskHref={(t) =>
            projectId
              ? `/dashboard/projects/${projectId}/tasks/${t.id}`
              : `/dashboard/projects/${t.project_id}/tasks/${t.id}`
          }
          canDrag={canDrag}
        />
      ))}
    </div>
  );
}
// -------- برد swimlane (هر نفر یک ردیف × ۵ ستون) --------
interface LaneMember {
  membership_id: number;
  full_name: string;
  username: string;
}

function SwimlaneBoard({
  tasks,
  members,
  projectId,
  showProject,
  canDrag,
}: {
  tasks: Task[];
  members: LaneMember[];
  projectId?: number;
  showProject: boolean;
  canDrag: boolean;
}) {
  // اعضای حاضر در تسک‌ها + اعضای پروژه (اگر عضو نداشت، lane «بدون مسئول»)
  const knownIds = new Set(members.map((m) => m.membership_id));
  const taskAssignees = tasks
    .filter((t) => t.assignee_id != null && !knownIds.has(t.assignee_id!))
    .map((t) => ({
      membership_id: t.assignee_id!,
      full_name: t.assignee_name ?? `عضو ${t.assignee_id}`,
      username: "",
    }));
  const allMembers = [...members, ...taskAssignees];

  // laneها: هر عضو + lane «بدون مسئول» (اگر تسک بدون مسئول هست)
  const unassigned = tasks.filter((t) => t.assignee_id == null);
  const lanes: { id: string; label: string; tasks: Task[] }[] = allMembers.map(
    (m) => ({
      id: `member-${m.membership_id}`,
      label: m.full_name || m.username,
      tasks: tasks.filter((t) => t.assignee_id === m.membership_id),
    }),
  );
  if (unassigned.length > 0) {
    lanes.push({
      id: "unassigned",
      label: "بدون مسئول",
      tasks: unassigned,
    });
  }

  if (lanes.length === 0) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        عضوی برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <div className="space-y-4 overflow-x-auto pb-2">
      {lanes.map((lane) => (
        <div key={lane.id} className="rounded-md border bg-muted/10">
          <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-2">
            <span className="text-sm font-semibold">{lane.label}</span>
            <span className="text-xs text-muted-foreground">
              {lane.tasks.length} تسک
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto p-2">
            {KANBAN_COLUMNS.map((status) => {
              const colTasks = lane.tasks.filter((t) => t.status === status);
              return (
                <div key={status} className="w-64 shrink-0">
                  <KanbanColumn
                    status={status}
                    tasks={colTasks}
                    showProject={showProject}
                    canDrag={canDrag}
                    taskHref={(t) =>
                      projectId
                        ? `/dashboard/projects/${projectId}/tasks/${t.id}`
                        : `/dashboard/projects/${t.project_id}/tasks/${t.id}`
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
