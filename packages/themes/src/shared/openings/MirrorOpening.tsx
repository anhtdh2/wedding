"use client";

import * as React from "react";
import { m } from "framer-motion";
import { MirrorFrame } from "../MirrorFrame";
import { CoupleNames, OpeningCover } from "./OpeningCover";
import type { OpeningProps } from "./types";

/** A mirror on a dressing table. The guest steps through the glass into the invitation. */
export function MirrorOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { coverImageUrl, weddingDateLabel } = data.heroData;
  const fade = { closed: { opacity: 1 }, opening: { opacity: 0 } };
  return (
    <OpeningCover
      isOpening={isOpening}
      motionLevel={motionLevel}
      holdSeconds={1.3}
      className="hw-paper bg-(--hw-bg)"
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-6 px-6 text-center"
      >
        <m.span variants={fade} transition={{ duration: 0.4 }} className="block">
          <span className="block text-sm text-(--hw-muted)">Trân trọng kính mời</span>
          <span className="hw-display mt-1 block text-3xl leading-snug">
            {guestName ?? "Quý khách"}
          </span>
        </m.span>
        <m.span
          variants={{ closed: { scale: 1 }, opening: { scale: 3.4 } }}
          transition={{ duration: 1.5, ease: [0.6, 0, 0.3, 1] }}
          className="block w-[min(300px,74%,calc(var(--hw-screen)*0.42))]"
        >
          <MirrorFrame>
            {coverImageUrl ? (
              <img src={coverImageUrl} alt="" className="h-full w-full object-cover sepia-[0.35]" />
            ) : (
              <span className="hw-mirror-glass absolute inset-0" />
            )}
            <m.span
              variants={{ closed: { opacity: 0 }, opening: { opacity: 1 } }}
              transition={{ duration: 0.7, delay: 0.7 }}
              className="absolute inset-0 bg-(--hw-bg)"
            />
          </MirrorFrame>
        </m.span>
        <m.span variants={fade} transition={{ duration: 0.4 }} className="block">
          <CoupleNames data={data} className="text-2xl leading-snug" />
          <span className="mt-1 block text-sm text-(--hw-muted)">{weddingDateLabel}</span>
          <span className="mt-5 block text-sm">Chạm vào gương để mở thiệp</span>
        </m.span>
      </button>
    </OpeningCover>
  );
}
