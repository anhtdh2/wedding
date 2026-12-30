"use client";

import * as React from "react";
import { m } from "framer-motion";
import type { OpeningProps } from "./types";

interface OpeningCoverProps extends Pick<OpeningProps, "isOpening" | "motionLevel"> {
  className?: string;
  /** Seconds the cover stays solid while its own animation plays. */
  holdSeconds: number;
  children: React.ReactNode;
}

const FADE_SECONDS = 0.45;

/** The full-screen layer of an opening. Children animate with the variants `closed` and `opening`. */
export function OpeningCover({
  isOpening,
  motionLevel,
  className = "",
  holdSeconds,
  children,
}: OpeningCoverProps) {
  const isFull = motionLevel === "full";
  return (
    <m.div
      initial={false}
      animate={isOpening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: FADE_SECONDS, delay: isFull ? holdSeconds : 0 }}
      className={`fixed inset-0 z-40 overflow-hidden ${isOpening ? "pointer-events-none" : ""} ${className}`}
    >
      <m.div
        initial={false}
        animate={isOpening && isFull ? "opening" : "closed"}
        className="h-full w-full"
      >
        {children}
      </m.div>
    </m.div>
  );
}

export function CoupleNames({
  data,
  className = "",
  ampersandClassName = "text-(--hw-accent)",
}: Pick<OpeningProps, "data"> & { className?: string; ampersandClassName?: string }) {
  return (
    <p className={`hw-display text-balance ${className}`}>
      {/* Break between the two names, not inside one */}
      <span className="inline-block">{data.heroData.groomName}</span>
      <span className={`mx-2 ${ampersandClassName}`}>&amp;</span>
      <span className="inline-block">{data.heroData.brideName}</span>
    </p>
  );
}

/** The words every closed cover greets with. A personal link puts the guest's own name here. */
export function GuestGreeting({
  guestName,
  labelClassName = "text-(--hw-muted)",
  nameClassName = "",
}: Pick<OpeningProps, "guestName"> & { labelClassName?: string; nameClassName?: string }) {
  return (
    <>
      <span className={`block text-base ${labelClassName}`}>Trân trọng kính mời</span>
      <span className={`hw-display mt-1.5 block text-3xl leading-snug text-balance ${nameClassName}`}>
        {guestName ?? "Quý khách"}
      </span>
    </>
  );
}
