"use client";

import * as React from "react";
import { m } from "framer-motion";
import { StarField } from "../StarField";
import { findConstellations } from "./constellations";
import { CoupleNames, OpeningCover } from "./OpeningCover";
import type { OpeningProps } from "./types";

/** Where each figure sits when there are two: one leaning left, one leaning right. */
const PAIR_PLACEMENTS = ["translate(6 4)", "translate(116 76)"];
const SINGLE_PLACEMENT = "translate(60 40)";

export function StarMapOpening({
  data,
  guestName,
  isOpening,
  motionLevel,
  onOpen,
}: OpeningProps) {
  const constellations = findConstellations(data.heroData.astrologyBadge);

  return (
    <OpeningCover
      isOpening={isOpening}
      motionLevel={motionLevel}
      holdSeconds={1.3}
      className="bg-(--hw-bg)"
    >
      <m.div
        variants={{ closed: { scale: 1 }, opening: { scale: 1.9 } }}
        transition={{ duration: 1.8, ease: [0.5, 0, 0.75, 0.4] }}
        className="absolute inset-0"
      >
        <StarField className="h-full w-full" />
      </m.div>

      <button
        type="button"
        onClick={onOpen}
        className="absolute inset-0 flex w-full cursor-pointer flex-col items-center justify-center gap-8 px-8 text-center"
      >
        <m.svg
          aria-hidden="true"
          viewBox="0 0 220 180"
          variants={{ closed: { scale: 1 }, opening: { scale: 1.35 } }}
          transition={{ duration: 1.6, ease: "easeIn" }}
          className="w-full max-w-[340px] overflow-visible text-(--hw-accent)"
        >
          {constellations.map((constellation, figure) => (
            <g
              key={figure}
              transform={constellations.length > 1 ? PAIR_PLACEMENTS[figure] : SINGLE_PLACEMENT}
            >
              {constellation.lines.map(([from, to]) => {
                const [x1, y1] = constellation.stars[from]!;
                const [x2, y2] = constellation.stars[to]!;
                return (
                  <m.path
                    key={`${from}-${to}`}
                    d={`M${x1} ${y1}L${x2} ${y2}`}
                    stroke="currentColor"
                    strokeWidth="0.7"
                    variants={{ closed: { opacity: 0.4 }, opening: { opacity: 1 } }}
                    transition={{ duration: 0.5, delay: from * 0.06 }}
                  />
                );
              })}
              {constellation.stars.map(([x, y], star) => (
                <g key={star} fill="currentColor">
                  <circle cx={x} cy={y} r="4.5" opacity="0.16" />
                  <circle cx={x} cy={y} r="1.7" />
                </g>
              ))}
            </g>
          ))}
        </m.svg>

        <m.span
          variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="block"
        >
          <span className="block text-sm text-(--hw-muted)">Dưới trời sao, kính mời</span>
          <span className="hw-display hw-text-glow mt-3 block text-3xl leading-snug">
            {guestName ?? "Quý khách"}
          </span>
          <CoupleNames data={data} className="mt-8 text-xl leading-snug" />
          <span className="mt-1 block text-sm text-(--hw-muted)">
            {data.heroData.weddingDateLabel}
          </span>
          <span className="mt-8 inline-block rounded-full border border-(--hw-accent)/50 px-6 py-3 text-sm text-(--hw-accent)">
            Chạm để mở bầu trời
          </span>
        </m.span>
      </button>
    </OpeningCover>
  );
}
