"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { SortableContentRow } from "./sortable-content-row";
import type { Content } from "../../types/content";

interface Props {
  contents: Content[];
  expandedId: number | null;
  onToggle: (id: number) => void;
  onEdit: (c: Content) => void;
  onDelete: (c: Content) => void;
  /** اگر false باشد، درگ غیرفعال است */
  canReorder?: boolean;
  /**
   * بعد از رها کردن، با ids جدید صدا زده می‌شود.
   * مسئولیت PATCH order با والد است (فقط کانتنت‌هایی که order‌شان عوض شده).
   */
  onReorder?: (orderedContents: Content[]) => void;
}

export function ContentList({
  contents,
  expandedId,
  onToggle,
  onEdit,
  onDelete,
  canReorder = false,
  onReorder,
}: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;

    const oldIndex = contents.findIndex((c) => c.id === active.id);
    const newIndex = contents.findIndex((c) => c.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const next = arrayMove(contents, oldIndex, newIndex);
    onReorder?.(next);
  };

  if (contents.length === 0) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        هنوز کانتنت‌ای برای این پروژه ثبت نشده است.
      </div>
    );
  }

  if (!canReorder) {
    // بدون پرمیشن: فقط نمایش (بدون DndContext)
    return (
      <div className="space-y-2">
        {contents.map((c) => (
          <SortableContentRow
            key={c.id}
            content={c}
            expanded={expandedId === c.id}
            onToggle={() => onToggle(c.id)}
            onEdit={() => onEdit(c)}
            onDelete={() => onDelete(c)}
            draggable={false}
          />
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={contents.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {contents.map((c) => (
            <SortableContentRow
              key={c.id}
              content={c}
              expanded={expandedId === c.id}
              onToggle={() => onToggle(c.id)}
              onEdit={() => onEdit(c)}
              onDelete={() => onDelete(c)}
              draggable
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}