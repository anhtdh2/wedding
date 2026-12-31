"use client";

import * as React from "react";
import { m, type TargetAndTransition } from "framer-motion";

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

/** How the parts of an invitation arrive as the guest scrolls. Each family has its own. */
export type RevealEffect = "rise" | "blur" | "zoom" | "tilt" | "wipe" | "unfold" | "slide" | "swing";

const REVEAL_FROM: Record<RevealEffect, TargetAndTransition> = {
  rise: { opacity: 0, y: 28 },
  blur: { opacity: 0, filter: "blur(14px)", scale: 1.04 },
  zoom: { opacity: 0, scale: 0.86 },
  tilt: { opacity: 0, rotateX: 38, y: 60, transformPerspective: 900 },
  // A strip stays uncovered: a box clipped away or folded flat never counts as scrolled into view
  wipe: { opacity: 0, clipPath: "inset(0% 0% 92% 0%)" },
  unfold: { opacity: 0, rotateX: -64, transformPerspective: 1100, transformOrigin: "50% 0%" },
  slide: { opacity: 0, x: -48 },
  swing: { opacity: 0, rotate: -7, y: 40, transformOrigin: "0% 100%" },
};

const REVEAL_TO: Record<RevealEffect, TargetAndTransition> = {
  rise: { opacity: 1, y: 0 },
  // Left on, a filter or a clip would cut the shadows and glows of what is inside
  blur: { opacity: 1, filter: "blur(0px)", scale: 1, transitionEnd: { filter: "none" } },
  zoom: { opacity: 1, scale: 1 },
  tilt: { opacity: 1, rotateX: 0, y: 0, transformPerspective: 900 },
  wipe: { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", transitionEnd: { clipPath: "none" } },
  unfold: { opacity: 1, rotateX: 0, transformPerspective: 1100, transformOrigin: "50% 0%" },
  slide: { opacity: 1, x: 0 },
  swing: { opacity: 1, rotate: 0, y: 0, transformOrigin: "0% 100%" },
};

const FADE = { from: { opacity: 0 }, to: { opacity: 1 } };

const RevealEffectContext = React.createContext<RevealEffect>("rise");
export const RevealEffectProvider = RevealEffectContext.Provider;

/** Brings its content in the first time it scrolls into view, the way its family does. */
export function Reveal({
  children,
  className,
  delay = 0,
  isFirstScreen = false,
  effect: ownEffect,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Fade in right away: the first screen must be complete, down to its last line, without scrolling. */
  isFirstScreen?: boolean;
  effect?: RevealEffect;
}) {
  const level = useMotionLevel();
  const familyEffect = React.useContext(RevealEffectContext);
  if (level === "none") return <div className={className}>{children}</div>;

  const effect = ownEffect ?? familyEffect;
  const isFull = level === "full";
  const shown = isFull ? REVEAL_TO[effect] : FADE.to;
  return (
    <m.div
      className={className}
      initial={isFull ? REVEAL_FROM[effect] : FADE.from}
      {...(isFirstScreen
        ? { animate: shown }
        : { whileInView: shown, viewport: { once: true, margin: "0px 0px -6% 0px" } })}
      transition={{ duration: isFull ? 0.9 : 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}

/** A name written letter by letter. Screen readers get it whole. */
export function Letters({
  text,
  className = "",
  delay = 0,
  step = 0.045,
}: {
  text: string;
  className?: string;
  delay?: number;
  step?: number;
}) {
  const level = useMotionLevel();
  if (level !== "full") return <span className={className}>{text}</span>;
  let place = 0;
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, index) => (
          <React.Fragment key={index}>
            {index > 0 && " "}
            {/* A word stays on one line */}
            <span className="inline-block whitespace-nowrap">
              {[...word.normalize("NFC")].map((letter, position) => (
                <span
                  key={position}
                  className="hw-letter inline-block"
                  style={{ animationDelay: `${delay + step * place++}s` }}
                >
                  {letter}
                </span>
              ))}
            </span>
          </React.Fragment>
        ))}
      </span>
    </span>
  );
}

/** Lines that light up word by word while the guest scrolls through them. */
export function LitWords({ text, className }: { text: string; className?: string }) {
  return (
    <p className={className}>
      {text.split(" ").map((word, index) => (
        <span key={index} className="hw-lit" style={{ "--i": index % 14 } as React.CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
