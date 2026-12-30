"use client";

import * as React from "react";
import type { AmbientEffect } from "../schema";
import { useMotionLevel } from "./motion";

/** Fixed sequences rather than random ones, spread so that no two neighbors move together. */
function spread(index: number, step: number, range: number): number {
  return (index * step) % range;
}

const PETALS = Array.from({ length: 11 }, (_, i) => ({
  left: `${spread(i, 37, 100)}%`,
  width: `${9 + spread(i, 5, 9)}px`,
  animationDuration: `${11 + spread(i, 7, 9)}s`,
  // Negative: some petals are already halfway down when the page opens
  animationDelay: `-${spread(i, 13, 19)}s`,
  "--hw-sway": `${(i % 2 === 0 ? 1 : -1) * (24 + spread(i, 17, 50))}px`,
}));

const SPARKLES = Array.from({ length: 20 }, (_, i) => ({
  left: `${spread(i, 41, 97)}%`,
  top: `${spread(i, 29, 96)}%`,
  width: `${7 + spread(i, 5, 11)}px`,
  animationDuration: `${3 + spread(i, 3, 4)}s`,
  animationDelay: `-${spread(i, 7, 6)}s`,
}));

/** Moves above the page without catching taps. Weak devices and "reduce motion" get nothing. */
export function AmbientLayer({ effect }: { effect: AmbientEffect }) {
  const motionLevel = useMotionLevel();
  const [isMounted, setIsMounted] = React.useState(false);
  // The server cannot know the visitor's motion settings
  React.useEffect(() => setIsMounted(true), []);

  if (!isMounted || motionLevel !== "full" || effect === "NONE") return null;

  return (
    <div
      aria-hidden="true"
      data-ambient={effect}
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {effect === "PETALS" &&
        PETALS.map((style, index) => (
          <svg
            key={index}
            viewBox="0 0 20 24"
            style={style as React.CSSProperties}
            className="hw-petal absolute top-0 h-auto text-(--hw-accent)"
          >
            <path
              d="M10 24C2 18 0 11 3 5c1.5-3 4-4 7-1.5C13 1 15.5 2 17 5c3 6 1 13-7 19Z"
              fill="currentColor"
            />
          </svg>
        ))}
      {effect === "SPARKLES" &&
        SPARKLES.map((style, index) => (
          <svg
            key={index}
            viewBox="0 0 20 20"
            style={style}
            className="hw-sparkle absolute h-auto text-(--hw-accent)"
          >
            <path
              d="M10 0c.8 6.4 2.8 8.9 10 10-7.2 1.1-9.2 3.6-10 10-.8-6.4-2.8-8.9-10-10 7.2-1.1 9.2-3.6 10-10Z"
              fill="currentColor"
            />
          </svg>
        ))}
      {effect === "FILM_GRAIN" && <div className="hw-grain absolute -inset-24" />}
    </div>
  );
}
