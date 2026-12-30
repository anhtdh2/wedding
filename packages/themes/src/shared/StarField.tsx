import * as React from "react";

const STAR_COUNT = 70;
const TWINKLING_EVERY = 5;

/** Repeatable "random" numbers, so the server and the browser draw the same sky. */
function scatter(index: number, salt: number): number {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const STARS = Array.from({ length: STAR_COUNT }, (_, i) => ({
  x: Math.round(scatter(i, 1) * 390),
  y: Math.round(scatter(i, 2) * 844),
  radius: Number((0.4 + scatter(i, 3) * 1.1).toFixed(2)),
  opacity: Number((0.25 + scatter(i, 4) * 0.6).toFixed(2)),
  delay: `${(-scatter(i, 5) * 4).toFixed(2)}s`,
}));

export function StarField({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMid slice"
      fill="currentColor"
      className={`pointer-events-none text-(--hw-accent) ${className}`}
    >
      {STARS.map((star, i) => (
        <circle
          key={i}
          cx={star.x}
          cy={star.y}
          r={star.radius}
          opacity={star.opacity}
          className={i % TWINKLING_EVERY === 0 ? "hw-twinkle" : undefined}
          style={i % TWINKLING_EVERY === 0 ? { animationDelay: star.delay } : undefined}
        />
      ))}
    </svg>
  );
}
