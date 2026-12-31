"use client";

import * as React from "react";
import { cn } from "@happywed/ui";

const GAP = 8;
const EDGE = 12;

/**
 * A panel hanging from a field, open for as long as it is rendered. It stands in the top layer, so no card,
 * dialog or scrolling column around the field can cut it off.
 */
export function Popover({
  anchor,
  toggle = anchor,
  onClose,
  width,
  height,
  className,
  children,
  onKeyDown,
  ...props
}: Omit<React.ComponentProps<"div">, "popover" | "ref" | "style"> & {
  anchor: React.RefObject<HTMLElement | null>;
  /** The button that opens and closes it: pressing it is not a press outside. */
  toggle?: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  /** Pixels; as wide as the field without it. */
  width?: number;
  /** The most room it needs, to choose between below and above the field. */
  height: number;
}) {
  const panelRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const panel = panelRef.current;
    const box = anchor.current;
    if (!panel || !box) return;
    panel.showPopover?.();

    const opened = box.getBoundingClientRect();
    const roomBelow = window.innerHeight - opened.bottom;
    const isBelow = roomBelow >= height + GAP + EDGE || roomBelow >= opened.top;

    function place() {
      const rect = box!.getBoundingClientRect();
      const panelWidth = Math.min(width ?? Math.max(rect.width, 200), window.innerWidth - 2 * EDGE);
      const room = (isBelow ? window.innerHeight - rect.bottom : rect.top) - GAP - EDGE;
      // Too little room on both sides, as on a phone with its keyboard up: cover the field instead
      const offset = Math.min(0, room - height);
      Object.assign(panel!.style, {
        width: `${panelWidth}px`,
        left: `${Math.max(EDGE, Math.min(rect.left, window.innerWidth - panelWidth - EDGE))}px`,
        top: isBelow ? `${Math.max(EDGE, rect.bottom + GAP + offset)}px` : "auto",
        bottom: isBelow ? "auto" : `${Math.max(EDGE, window.innerHeight - rect.top + GAP + offset)}px`,
        maxHeight: `${Math.min(height, window.innerHeight - 2 * EDGE)}px`,
      });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor, width, height]);

  React.useEffect(() => {
    function handlePointer(event: PointerEvent) {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !toggle.current?.contains(target)) onClose();
    }
    document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [toggle, onClose]);

  return (
    <div
      ref={panelRef}
      popover="manual"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          // Closes the panel, not the dialog it may stand in
          event.preventDefault();
          event.stopPropagation();
          return onClose();
        }
        onKeyDown?.(event);
      }}
      className={cn(
        "fixed inset-auto m-0 overflow-y-auto overscroll-contain rounded-[1.5rem] bg-white text-ink shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_32px_64px_-20px_rgb(0_0_0/0.32)] transition-[opacity,scale,translate] duration-250 ease-out-soft starting:-translate-y-2 starting:scale-[0.97] starting:opacity-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
