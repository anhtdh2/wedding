"use client";

import * as React from "react";
import { m } from "framer-motion";
import { CoupleNames, OpeningCover } from "./OpeningCover";
import type { OpeningProps } from "./types";

export interface SealDesign {
  /** The seal itself, filling a square box. It is drawn twice: once for each broken half. */
  art: React.ReactNode;
  /** Decoration on the closed doors, drawn across the full screen. */
  doorArt: React.ReactNode;
}

// The left half reaches 1% further, so no seam shows before the seal breaks
const CRACK_LEFT = "[clip-path:polygon(0_0,54%_0,46%_20%,58%_42%,45%_66%,53%_100%,0_100%)]";
const CRACK_RIGHT = "[clip-path:polygon(53%_0,100%_0,100%_100%,52%_100%,44%_66%,57%_42%,45%_20%)]";

const DOORS = [
  { key: "left", clip: "[clip-path:inset(0_50%_0_0)]", exitX: "-55%" },
  // Half a pixel of overlap hides the seam between the doors
  { key: "right", clip: "[clip-path:inset(0_0_0_calc(50%-0.5px))]", exitX: "55%" },
];

const SEAL_HALVES = [
  { key: "left", crack: CRACK_LEFT, x: -46, rotate: -20 },
  { key: "right", crack: CRACK_RIGHT, x: 46, rotate: 16 },
];

export function WaxSealOpening({
  data,
  guestName,
  isOpening,
  motionLevel,
  onOpen,
  seal,
}: OpeningProps & { seal: SealDesign }) {
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.55}>
      {DOORS.map((door) => (
        <m.div
          key={door.key}
          aria-hidden="true"
          variants={{ closed: { x: 0 }, opening: { x: door.exitX } }}
          transition={{ duration: 1.1, delay: 0.6, ease: [0.7, 0, 0.2, 1] }}
          className={`absolute inset-0 bg-(--hw-bg) ${door.clip}`}
        >
          {seal.doorArt}
        </m.div>
      ))}

      <button
        type="button"
        onClick={onOpen}
        className="group absolute inset-0 flex w-full cursor-pointer flex-col items-center justify-center gap-9 px-10 text-center"
      >
        <m.span
          variants={{ closed: { opacity: 1, y: 0 }, opening: { opacity: 0, y: -12 } }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="block"
        >
          <span className="block text-sm text-(--hw-muted)">Trân trọng kính mời</span>
          <span className="hw-display mt-1 block text-2xl leading-snug">
            {guestName ?? "Quý khách"}
          </span>
        </m.span>

        <span className="relative block h-36 w-36 transition-transform duration-200 group-active:scale-95">
          {SEAL_HALVES.map((half) => (
            <m.span
              key={half.key}
              aria-hidden="true"
              variants={{
                closed: { x: 0, y: 0, rotate: 0, opacity: 1 },
                opening: { x: half.x, y: 60, rotate: half.rotate, opacity: [1, 1, 0] },
              }}
              transition={{ duration: 0.8, ease: [0.3, 0, 0.6, 1] }}
              className={`absolute inset-0 ${half.crack}`}
            >
              {seal.art}
            </m.span>
          ))}
        </span>

        <m.span
          variants={{ closed: { opacity: 1, y: 0 }, opening: { opacity: 0, y: 12 } }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="block"
        >
          <CoupleNames data={data} className="text-3xl leading-snug" />
          <span className="mt-2 block text-sm text-(--hw-muted)">
            {data.heroData.weddingDateLabel}
          </span>
          <span className="mt-6 block text-sm font-medium">Chạm dấu niêm phong để mở thiệp</span>
        </m.span>
      </button>
    </OpeningCover>
  );
}
