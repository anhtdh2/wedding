"use client";

import * as React from "react";
import { m } from "framer-motion";

/** full: everything. light: short fades only, for weak devices. none: the visitor asked for no motion. */
export type MotionLevel = "full" | "light" | "none";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const WEAK_DEVICE_CORES = 4;

const MotionLevelContext = React.createContext<MotionLevel>("full");
export const MotionLevelProvider = MotionLevelContext.Provider;

export function useMotionLevel(): MotionLevel {
  return React.useContext(MotionLevelContext);
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function detectMotionLevel(): MotionLevel {
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return "none";
  return navigator.hardwareConcurrency <= WEAK_DEVICE_CORES ? "light" : "full";
}

export function useDetectedMotionLevel(): MotionLevel {
  return React.useSyncExternalStore<MotionLevel>(subscribe, detectMotionLevel, () => "full");
}

/** Fades its content in the first time it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  isFirstScreen = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Fade in right away: the first screen must be complete, down to its last line, without scrolling. */
  isFirstScreen?: boolean;
}) {
  const level = useMotionLevel();
  if (level === "none") return <div className={className}>{children}</div>;

  const shown = { opacity: 1, y: 0 };
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: level === "full" ? 28 : 0 }}
      {...(isFirstScreen
        ? { animate: shown }
        : { whileInView: shown, viewport: { once: true, margin: "0px 0px -6% 0px" } })}
      transition={{ duration: level === "full" ? 0.8 : 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}
