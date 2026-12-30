"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { WeddingContent } from "../schema";
import { useMotionLevel } from "./motion";

interface LightboxProps {
  images: WeddingContent["gallery"];
  initialIndex: number;
  onClose: () => void;
}

/** Share of a photo's width within which the strip counts as resting on it. */
const SETTLED_DISTANCE = 0.02;

const CONTROL_CLASSES =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-30";

/** Swiping is the browser's own scroll snapping, so it stays smooth on slow phones. */
export function Lightbox({ images, initialIndex, onClose }: LightboxProps) {
  const [index, setIndex] = React.useState(initialIndex);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  // Where the strip is heading, so quick presses add up while it is still moving
  const targetRef = React.useRef(initialIndex);
  const isStill = useMotionLevel() === "none";

  const step = React.useCallback(
    (offset: -1 | 1) => {
      const track = trackRef.current;
      const next = targetRef.current + offset;
      if (!track || next < 0 || next >= images.length) return;
      targetRef.current = next;
      track.scrollTo({ left: next * track.clientWidth, behavior: isStill ? "instant" : "smooth" });
    },
    [images.length, isStill],
  );

  React.useLayoutEffect(() => {
    const track = trackRef.current;
    track?.scrollTo({ left: initialIndex * track.clientWidth, behavior: "instant" });
  }, [initialIndex]);

  function handleScroll(event: React.UIEvent<HTMLDivElement>) {
    const { scrollLeft, clientWidth } = event.currentTarget;
    if (clientWidth === 0) return;
    const position = scrollLeft / clientWidth;
    const nearest = Math.round(position);
    setIndex(nearest);
    if (Math.abs(position - nearest) < SETTLED_DISTANCE) targetRef.current = nearest;
  }

  React.useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") step(1);
      else if (event.key === "ArrowLeft") step(-1);
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, onClose]);

  const current = images[index];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Album ảnh cưới"
      className="fixed inset-0 z-[60] flex flex-col bg-black/95 text-white"
    >
      <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <p aria-live="polite" className="text-sm tabular-nums">
          {index + 1}/{images.length}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Đóng album"
          className={CONTROL_CLASSES}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]"
      >
        {images.map((image, i) => (
          <div
            key={image.id}
            className="flex h-full w-full shrink-0 snap-center snap-always items-center justify-center p-2"
          >
            {/* Full-size photos are heavy: load only the current one and its neighbours */}
            {Math.abs(i - index) <= 1 && (
              <img
                src={image.url}
                alt={image.caption || `Ảnh cưới ${i + 1}`}
                draggable={false}
                className="max-h-full max-w-full object-contain select-none"
              />
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={index === 0}
          aria-label="Ảnh trước"
          className={CONTROL_CLASSES}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="min-h-5 text-center text-sm break-words text-white/90">{current?.caption}</p>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={index === images.length - 1}
          aria-label="Ảnh sau"
          className={CONTROL_CLASSES}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
