"use client";

import * as React from "react";
import { m } from "framer-motion";
import { DoubleJoy } from "../ornaments";
import { CoupleNames, OpeningCover } from "./OpeningCover";
import type { OpeningProps } from "./types";

const EASE = [0.65, 0, 0.2, 1] as const;

/** Solid, so the gold hems of the curtains do not run through the words. */
const PLAQUE =
  "block max-w-full rounded-2xl border border-(--hw-accent)/70 bg-(--hw-primary) px-7 py-4 shadow-2xl";

/** Each half of the double happiness leaves with its own curtain. */
const HALVES = [
  {
    key: "left",
    curtain: "left-0 origin-left",
    trim: "right-0",
    badge: "[clip-path:inset(-20%_50%_-20%_-20%)]",
    exitX: "-62vw",
  },
  {
    key: "right",
    curtain: "right-0 origin-right",
    trim: "left-0",
    // Half a pixel of overlap hides the seam between the halves
    badge: "[clip-path:inset(-20%_-20%_-20%_calc(50%-0.5px))]",
    exitX: "62vw",
  },
];

export function CurtainOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.55}>
      {HALVES.map((half) => (
        <m.div
          key={half.key}
          aria-hidden="true"
          variants={{ closed: { scaleX: 1 }, opening: { scaleX: 0.06 } }}
          transition={{ duration: 1.5, delay: 0.25, ease: EASE }}
          className={`hw-velvet absolute inset-y-0 w-[50.5%] ${half.curtain}`}
        >
          <span className={`hw-gold-trim absolute inset-y-0 w-2 ${half.trim}`} />
        </m.div>
      ))}

      {/* The pelmet the curtains hang from */}
      <m.div
        aria-hidden="true"
        variants={{ closed: { y: 0 }, opening: { y: "-110%" } }}
        transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
        className="hw-pelmet absolute inset-x-0 top-0 h-20"
      />

      <button
        type="button"
        onClick={onOpen}
        className="group absolute inset-0 flex w-full cursor-pointer flex-col items-center justify-center gap-8 px-9 text-center text-(--hw-on-primary)"
      >
        <m.span
          variants={{ closed: { opacity: 1, y: 0 }, opening: { opacity: 0, y: -14 } }}
          transition={{ duration: 0.35 }}
          className={PLAQUE}
        >
          <span className="block text-sm opacity-90">Trân trọng kính mời</span>
          <span className="hw-display mt-1 block text-3xl leading-snug">
            {guestName ?? "Quý khách"}
          </span>
        </m.span>

        <span className="relative block h-36 w-36 transition-transform duration-200 group-active:scale-95">
          {HALVES.map((half) => (
            <m.span
              key={half.key}
              aria-hidden="true"
              variants={{ closed: { x: 0 }, opening: { x: half.exitX } }}
              transition={{ duration: 1.35, delay: 0.25, ease: EASE }}
              className={`absolute inset-0 ${half.badge}`}
            >
              <span className="hw-gold flex h-full w-full items-center justify-center rounded-full p-1.5 shadow-2xl">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-(--hw-primary) p-1.5">
                  <span className="flex h-full w-full items-center justify-center rounded-full border border-(--hw-accent)">
                    <DoubleJoy className="h-16 w-auto text-(--hw-accent)" />
                  </span>
                </span>
              </span>
            </m.span>
          ))}
        </span>

        <m.span
          variants={{ closed: { opacity: 1, y: 0 }, opening: { opacity: 0, y: 14 } }}
          transition={{ duration: 0.35 }}
          className={PLAQUE}
        >
          <CoupleNames data={data} className="text-3xl leading-snug" />
          <span className="mt-2 block text-sm opacity-90">{data.heroData.weddingDateLabel}</span>
          <span className="mt-4 block border-t border-(--hw-accent)/50 pt-3 text-sm font-medium">
            Chạm để vén rèm
          </span>
        </m.span>
      </button>
    </OpeningCover>
  );
}
