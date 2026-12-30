"use client";

import * as React from "react";
import { m } from "framer-motion";
import { CoupleNames, OpeningCover } from "./OpeningCover";
import type { OpeningProps } from "./types";

const EASE = [0.6, 0, 0.2, 1] as const;

function getInitial(name: string): string {
  // Vietnamese given names come last: "Minh Anh" signs as A
  return name.trim().split(/\s+/).at(-1)?.charAt(0).toUpperCase() ?? "";
}

export function EnvelopeOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName, weddingDateLabel } = data.heroData;

  return (
    <OpeningCover
      isOpening={isOpening}
      motionLevel={motionLevel}
      holdSeconds={1.5}
      className="bg-(--hw-bg)"
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-10 px-6 text-center"
      >
        <m.span
          variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }}
          className="block max-w-xs"
        >
          <span className="block text-sm text-(--hw-muted)">Thân gửi</span>
          <span className="hw-display mt-1 block text-2xl leading-snug">
            {guestName ?? "Quý khách"}
          </span>
        </m.span>

        <span className="relative block h-[212px] w-[min(320px,82%)] [perspective:900px]">
          <span className="hw-tint-strong absolute inset-0 shadow-2xl" />

          <m.span
            variants={{ closed: { y: 0 }, opening: { y: -150 } }}
            transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
            className="absolute inset-x-4 top-3 bottom-3 flex flex-col items-center justify-center gap-2 bg-(--hw-surface) px-4 shadow-md"
          >
            <CoupleNames data={data} className="text-2xl leading-snug" />
            <span className="text-xs text-(--hw-muted)">{weddingDateLabel}</span>
          </m.span>

          <span className="hw-tint absolute inset-0 [clip-path:polygon(0_0,50%_56%,100%_0,100%_100%,0_100%)]" />
          <svg
            aria-hidden="true"
            viewBox="0 0 320 212"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full text-(--hw-accent)"
          >
            <path
              d="M0 212L134 100M320 212L186 100"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.55"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <m.span
            variants={{
              closed: { rotateX: 0, zIndex: 1 },
              opening: { rotateX: 180, zIndex: -1 },
            }}
            transition={{ duration: 0.7, ease: EASE, zIndex: { delay: 0.35, duration: 0 } }}
            className="absolute inset-x-0 top-0 h-[62%] origin-top drop-shadow-md"
          >
            <span className="hw-tint-strong absolute inset-0 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          </m.span>

          <m.span
            variants={{ closed: { opacity: 1, scale: 1 }, opening: { opacity: 0, scale: 0.7 } }}
            transition={{ duration: 0.25 }}
            className="hw-wax hw-display absolute top-[62%] left-1/2 z-[2] -mt-8 -ml-8 flex h-16 w-16 items-center justify-center rounded-full bg-(--hw-primary) text-lg text-(--hw-on-primary)"
          >
            {getInitial(groomName)}
            <span className="mx-0.5 text-xs">&amp;</span>
            {getInitial(brideName)}
          </m.span>
        </span>

        <m.span
          variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }}
          className="block border-b border-(--hw-text) pb-1 text-sm"
        >
          Mở phong bì thiệp cưới
        </m.span>
      </button>
    </OpeningCover>
  );
}
