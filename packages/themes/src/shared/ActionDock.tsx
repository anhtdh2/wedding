"use client";

import * as React from "react";
import { Gift, Heart, Mail } from "lucide-react";
import { useMotionLevel } from "./motion";

interface ActionDockProps {
  /** Left out when the couple hid that section. */
  onRsvp?: () => void;
  onWish?: () => void;
  onGift?: () => void;
  isVisible: boolean;
}

interface FlyingHeart {
  id: number;
  style: React.CSSProperties;
}

const HEARTS_PER_TAP = 7;
const MAX_HEARTS = 42;
const HEART_COLORS = ["#E11D48", "#F43F5E", "#FB7185", "#F9A8D4", "#FBBF24"];

function createHeart(id: number): FlyingHeart {
  const spread = (range: number) => (Math.random() - 0.5) * range;
  return {
    id,
    style: {
      "--hw-heart-x": `${spread(170)}px`,
      "--hw-heart-y": `${-260 - Math.random() * 260}px`,
      "--hw-heart-turn": `${spread(70)}deg`,
      color: HEART_COLORS[id % HEART_COLORS.length],
      width: `${16 + Math.random() * 18}px`,
      animationDelay: `${Math.random() * 0.25}s`,
    } as React.CSSProperties,
  };
}

function HeartButton({ className }: { className: string }) {
  const motionLevel = useMotionLevel();
  const nextId = React.useRef(0);
  const [hearts, setHearts] = React.useState<FlyingHeart[]>([]);
  const [count, setCount] = React.useState(0);

  function sendHearts() {
    setCount((prev) => prev + 1);
    if (motionLevel === "none") return;
    const added = Array.from({ length: HEARTS_PER_TAP }, () => createHeart(nextId.current++));
    setHearts((prev) => [...prev, ...added].slice(-MAX_HEARTS));
  }

  return (
    <button
      type="button"
      aria-label="Thả tim"
      onClick={sendHearts}
      className={`relative ${className}`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute bottom-8 left-1/2">
        {hearts.map((heart) => (
          <Heart
            key={heart.id}
            style={heart.style}
            fill="currentColor"
            strokeWidth={0}
            onAnimationEnd={() =>
              setHearts((prev) => prev.filter((other) => other.id !== heart.id))
            }
            className="hw-heart-fly absolute bottom-0 h-auto"
          />
        ))}
      </span>
      <Heart
        strokeWidth={1.5}
        className={`h-5 w-5 ${count > 0 ? "fill-rose-500 text-rose-500" : ""}`}
      />
      <span role="status" className="sr-only">
        {count > 0 && `Đã gửi ${count} lượt tim chúc phúc`}
      </span>
    </button>
  );
}

/** A slim bar of glass with the guest's four actions. It stays away while the first screen shows. */
export function ActionDock({ onRsvp, onWish, onGift, isVisible }: ActionDockProps) {
  const iconClassName =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors active:bg-(--hw-text)/10";

  return (
    <div
      inert={!isVisible}
      className={`hw-dock pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] transition-[translate,opacity] duration-500 motion-reduce:transition-none ${
        isVisible ? "" : "translate-y-24 opacity-0"
      }`}
    >
      <div
        role="group"
        aria-label="Thao tác nhanh"
        className="hw-glass pointer-events-auto flex items-center gap-0.5 rounded-full p-1"
      >
        {onRsvp && (
          <button
            type="button"
            aria-label="Xác nhận tham dự"
            onClick={onRsvp}
            className="flex h-11 items-center rounded-full bg-(--hw-primary) px-5 text-sm font-medium whitespace-nowrap text-(--hw-on-primary)"
          >
            Xác nhận
          </button>
        )}
        {onWish && (
          <button type="button" aria-label="Gửi lời chúc" onClick={onWish} className={iconClassName}>
            <Mail className="h-5 w-5" strokeWidth={1.5} />
          </button>
        )}
        {onGift && (
          <button
            type="button"
            aria-label="Mừng cưới qua mã QR"
            onClick={onGift}
            className={iconClassName}
          >
            <Gift className="h-5 w-5" strokeWidth={1.5} />
          </button>
        )}
        <HeartButton className={iconClassName} />
      </div>
    </div>
  );
}
