"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { ContentRow } from "./content-row";
import type { Content } from "../../types/content";

interface Props {
  content: Content;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  /** اگر false باشد، درگ غیرفعال است (بدون پرمیشن) */
  draggable?: boolean;
}

export function SortableContentRow({
  content,
  expanded,
  onToggle,
  onEdit,
  onDelete,
  draggable = true,
}: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: content.id,
      disabled: !draggable,
      data: { content },
    });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className={cn("relative", isDragging && "z-10")}
    >
      {/* دستگیرهٔ درگ در سمت راست (RTL) */}
      {draggable && (
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="absolute end-1 top-1/2 z-10 -translate-y-1/2 cursor-grab rounded-md p-1 text-muted-foreground hover:bg-muted active:cursor-grabbing"
          aria-label="جابه‌جایی"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      )}
      <div className="pe-8">
        <ContentRow
          content={content}
          expanded={expanded}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
}