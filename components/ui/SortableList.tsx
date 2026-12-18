"use client";

import { useId, useState, type ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";

type RenderCtx = { handle: ReactNode; isDragging: boolean };

type Props<T> = {
  items: T[];
  getId: (item: T) => string;
  renderItem: (item: T, ctx: RenderCtx) => ReactNode;
  /**
   * Called with the new order of ids. Return (or resolve to) `false` to undo the move.
   * The list updates instantly (optimistic) and rolls back on failure.
   */
  onReorder: (ids: string[], items: T[]) => Promise<boolean | void> | boolean | void;
  layout?: "list" | "grid";
  className?: string;
  gap?: string;
  /** Turn dragging off (e.g. while a filter is applied) */
  disabled?: boolean;
  label?: string;
};

function Row<T>({ id, item, renderItem, layout, disabled }: { id: string; item: T; renderItem: Props<T>["renderItem"]; layout: "list" | "grid"; disabled?: boolean }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const handle = disabled ? null : (
    <button
      type="button"
      ref={setActivatorNodeRef}
      aria-label="Drag to reorder (or press space, then use the arrow keys)"
      className={cn(
        "touch-none cursor-grab rounded-md p-1.5 text-muted/80 transition hover:bg-border/60 hover:text-text active:cursor-grabbing",
        layout === "grid" && "bg-surface/90 shadow",
      )}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="size-5" />
    </button>
  );
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("relative", isDragging && "z-20 opacity-90 [&>*]:shadow-xl")}
    >
      {renderItem(item, { handle, isDragging })}
    </div>
  );
}

/** Drag-to-reorder list or grid (mouse, touch and keyboard). */
export function SortableList<T>({ items, getId, renderItem, onReorder, layout = "list", className, gap = "gap-2.5", disabled, label = "Reorderable list" }: Props<T>) {
  const [local, setLocal] = useState(items);
  // A fixed id keeps dnd-kit's accessibility ids the same on the server and in the browser.
  const dndId = useId();
  const [seenItems, setSeenItems] = useState(items);
  if (seenItems !== items) {
    setSeenItems(items);
    setLocal(items);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = local.findIndex((i) => getId(i) === active.id);
    const to = local.findIndex((i) => getId(i) === over.id);
    if (from < 0 || to < 0) return;
    const previous = local;
    const next = arrayMove(local, from, to);
    setLocal(next);
    try {
      const res = await onReorder(next.map(getId), next);
      if (res === false) setLocal(previous);
    } catch {
      setLocal(previous);
      toast.error("Couldn't save the new order. Nothing was changed.");
    }
  }

  return (
    <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={local.map(getId)} strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy} disabled={disabled}>
        <div role="list" aria-label={label} className={cn(layout === "list" ? `flex flex-col ${gap}` : "grid", className)}>
          {local.map((item) => (
            <Row key={getId(item)} id={getId(item)} item={item} renderItem={renderItem} layout={layout} disabled={disabled} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
