"use client";

import * as React from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type ScreenReaderInstructions,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { cn } from "@happywed/ui";

const SCREEN_READER_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    "Nhấn phím cách để nhấc mục này, dùng phím mũi tên để di chuyển, nhấn phím cách lần nữa để thả, hoặc Escape để hủy.",
};

const CONTROL_CLASSES =
  "flex h-11 w-9 items-center lg:h-8 lg:w-7 justify-center rounded-lg text-ink-3 hover:bg-mist hover:text-ink disabled:pointer-events-none disabled:opacity-30";

interface SortableListProps<T extends { id: string }> {
  items: T[];
  onReorder: (items: T[]) => void;
  getLabel: (item: T) => string;
  /** `controls` holds the drag handle and the up/down buttons. */
  renderItem: (item: T, controls: React.ReactNode, index: number) => React.ReactNode;
  layout?: "list" | "grid";
  className?: string;
}

export function SortableList<T extends { id: string }>({
  items,
  onReorder,
  getLabel,
  renderItem,
  layout = "list",
  className,
}: SortableListProps<T>) {
  const contextId = React.useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function move(from: number, to: number) {
    if (from !== to && from >= 0 && to >= 0) onReorder(arrayMove(items, from, to));
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over) return;
    move(
      items.findIndex((item) => item.id === active.id),
      items.findIndex((item) => item.id === over.id),
    );
  }

  return (
    <DndContext
      id={contextId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={{ screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }}
    >
      <SortableContext
        items={items}
        strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy}
      >
        <ul className={className}>
          {items.map((item, index) => (
            <SortableItem
              key={item.id}
              id={item.id}
              label={getLabel(item)}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              onMove={(offset) => move(index, index + offset)}
              render={(controls) => renderItem(item, controls, index)}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableItem({
  id,
  label,
  isFirst,
  isLast,
  onMove,
  render,
}: {
  id: string;
  label: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (offset: -1 | 1) => void;
  render: (controls: React.ReactNode) => React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("relative", isDragging && "z-10 opacity-80 shadow-lg")}
    >
      {render(
        <span className="flex shrink-0 items-center">
          <button
            type="button"
            className={cn(CONTROL_CLASSES, "cursor-grab touch-none active:cursor-grabbing")}
            {...attributes}
            {...listeners}
            aria-label={`Kéo để sắp xếp ${label}`}
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={CONTROL_CLASSES}
            disabled={isFirst}
            onClick={() => onMove(-1)}
            aria-label={`Chuyển ${label} lên trước`}
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={CONTROL_CLASSES}
            disabled={isLast}
            onClick={() => onMove(1)}
            aria-label={`Chuyển ${label} ra sau`}
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </span>,
      )}
    </li>
  );
}
