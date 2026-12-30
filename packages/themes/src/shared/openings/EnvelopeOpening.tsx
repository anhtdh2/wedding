"use client";

import * as React from "react";
import { m } from "framer-motion";
import { EnvelopeBack, EnvelopeFlap, EnvelopePocket } from "../Envelope";
import { getInitial, Seal } from "../Seal";
import { CoupleNames, OpeningCover } from "./OpeningCover";
import type { OpeningProps } from "./types";

const EASE = [0.6, 0, 0.2, 1] as const;

export interface EnvelopeDesign {
  /** CSS colors of the paper and of the wax. */
  color?: string;
  wax?: string;
  /** Flowers, pearls: laid over the closed envelope, which is 320:212. */
  art?: React.ReactNode;
}

export function EnvelopeOpening({
  data,
  guestName,
  isOpening,
  motionLevel,
  onOpen,
  envelope = {},
}: OpeningProps & { envelope?: EnvelopeDesign }) {
  const { groomName, brideName, weddingDateLabel } = data.heroData;

  return (
    <OpeningCover
      isOpening={isOpening}
      motionLevel={motionLevel}
      holdSeconds={1.5}
      className="hw-paper bg-(--hw-bg)"
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-14 px-6 text-center"
      >
        <m.span
          variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }}
          className="block max-w-xs"
        >
          <span className="block text-sm text-(--hw-muted)">Trân trọng kính mời</span>
          <span className="hw-display mt-2 block text-3xl leading-snug">
            {guestName ?? "Quý khách"}
          </span>
        </m.span>

        <span
          style={{ color: envelope.color }}
          className={`relative block aspect-[320/212] w-[min(330px,86%)] drop-shadow-[0_22px_28px_rgb(0_0_0/0.28)] [perspective:900px] ${envelope.color ? "" : "hw-envelope"}`}
        >
          <EnvelopeBack />
          <m.span
            variants={{ closed: { y: 0 }, opening: { y: -150 } }}
            transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
            className="hw-paper absolute inset-x-4 top-3 bottom-3 flex flex-col items-center justify-center gap-2 bg-(--hw-surface) px-4 text-(--hw-text) shadow-md"
          >
            <CoupleNames data={data} className="text-2xl leading-snug" />
            <span className="text-xs text-(--hw-muted)">{weddingDateLabel}</span>
          </m.span>
          <EnvelopePocket />
          <m.span
            variants={{
              closed: { rotateX: 0, zIndex: 1 },
              opening: { rotateX: 180, zIndex: -1 },
            }}
            transition={{ duration: 0.7, ease: EASE, zIndex: { delay: 0.35, duration: 0 } }}
            className="absolute inset-x-0 top-0 h-[64%] origin-top"
          >
            <EnvelopeFlap />
          </m.span>
          <m.span
            variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-[2]"
          >
            <span className="hw-paper absolute inset-0 opacity-70" />
            {envelope.art}
            <span className="absolute top-[58%] left-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2">
              <Seal motif="blank" wax={envelope.wax}>
                <span className="text-xl leading-none">
                  {getInitial(groomName)}
                  <span className="mx-px text-sm">&amp;</span>
                  {getInitial(brideName)}
                </span>
              </Seal>
            </span>
          </m.span>
        </span>

        <m.span
          variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }}
          className="block text-sm text-(--hw-muted)"
        >
          Chạm để mở phong bì
        </m.span>
      </button>
    </OpeningCover>
  );
}
