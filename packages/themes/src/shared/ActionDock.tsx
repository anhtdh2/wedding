"use client";

import * as React from "react";
import { CalendarCheck, Heart, MessageCircleHeart, QrCode } from "lucide-react";
import { useMotionLevel } from "./motion";

interface ActionDockProps {
  /** Left out when the couple hid that section. */
  onRsvp?: () => void;
  onWish?: () => void;
  onGift?: () => void;
  music: React.ReactNode;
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
    <button type="button" onClick={sendHearts} className={`relative ${className}`}>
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
      <Heart className={`h-5 w-5 ${count > 0 ? "fill-rose-500 text-rose-500" : ""}`} />
      <span>Thả tim</span>
      <span role="status" className="sr-only">
        {count > 0 && `Đã gửi ${count} lượt tim chúc phúc`}
      </span>
    </button>
  );
}

/** The bar that keeps the guest's four actions, and the music, one tap away. */
export function ActionDock({ onRsvp, onWish, onGift, music }: ActionDockProps) {
  const actions = [
    { label: "Xác nhận", hint: "Xác nhận tham dự", icon: CalendarCheck, onClick: onRsvp },
    { label: "Lời chúc", hint: "Gửi lời chúc", icon: MessageCircleHeart, onClick: onWish },
    { label: "Mừng cưới", hint: "Mừng cưới qua mã QR", icon: QrCode, onClick: onGift },
  ];
  const itemClassName =
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full text-[11px] leading-none font-medium whitespace-nowrap transition-colors active:bg-(--hw-text)/10";

  return (
    <div className="hw-dock pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto flex w-full max-w-[400px] items-center gap-2">
        <div
          role="group"
          aria-label="Thao tác nhanh"
          className="flex h-14 min-w-0 flex-1 rounded-full border border-(--hw-text)/15 bg-(--hw-surface) px-1.5 text-(--hw-text) shadow-lg"
        >
          {actions.map(
            ({ label, hint, icon: Icon, onClick }) =>
              onClick && (
                <button
                  key={label}
                  type="button"
                  aria-label={hint}
                  onClick={onClick}
                  className={itemClassName}
                >
                  <Icon className="h-5 w-5" />
                  <span>{label}</span>
                </button>
              ),
          )}
          <HeartButton className={itemClassName} />
        </div>
        {music}
      </div>
    </div>
  );
}
