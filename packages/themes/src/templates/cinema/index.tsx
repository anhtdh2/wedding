"use client";

import * as React from "react";
import { m } from "framer-motion";
import { Play } from "lucide-react";
import { CINEMA_PRESETS } from "../../presets/cinema";
import { getVietnamDateParts } from "../../shared/calendar";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/invitation-context";
import { CoverPhoto, type KitDesign } from "../../shared/kit";
import { Letters, Reveal } from "../../shared/motion";
import { OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { createKitTheme } from "../../shared/template";
import type { CinemaVariant } from "../../variant";

/** Màn ảnh rộng: the lights go down, a leader counts, and the couple's story runs as a film. */

const COPY = {
  letter: "Một bộ phim dài tập, khởi chiếu từ ngày cưới của",
  story: "Phim kể về",
  events: "Suất chiếu",
  gallery: "Cảnh quay",
  rsvp: "Giữ ghế cho bạn nhé?",
  rsvpNote: "Rạp nhỏ, ghế có hạn. Bạn báo trước để tụi mình xếp chỗ đẹp.",
  guestbook: "Khán giả nói gì",
  gift: "Hậu trường xin cảm ơn",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.2rem,11cqw,3.4rem)] leading-[1.15] text-balance",
  panel: "rounded-lg bg-(--hw-surface) px-6 py-8",
  photo: "rounded-sm",
  button: "rounded-sm bg-(--hw-accent) text-(--hw-bg)!",
  reveal: "blur",
  countdown: "flip",
  story: "scenes",
  events: "tickets",
  gallery: "reel",
  rsvpClassName: "bg-(--hw-surface)",
};

/** The numbers and the sweeping hand that run before a film. */
function Leader({ isRunning }: { isRunning: boolean }) {
  return (
    <span className="relative flex aspect-square w-52 items-center justify-center rounded-full border border-current/50">
      <span className="absolute inset-3 rounded-full border border-current/30" />
      <span className="absolute inset-y-0 left-1/2 w-px bg-current/30" />
      <span className="absolute inset-x-0 top-1/2 h-px bg-current/30" />
      {isRunning ? (
        <>
          <span className="hw-leader-sweep absolute inset-0 rounded-full" />
          {[3, 2, 1].map((number, index) => (
            <m.span
              key={number}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.5, times: [0, 0.05, 0.92, 1], delay: index * 0.5 }}
              className="hw-display absolute text-8xl"
            >
              {number}
            </m.span>
          ))}
        </>
      ) : (
        <Play aria-hidden="true" className="relative h-12 w-12 translate-x-1 fill-current" strokeWidth={0} />
      )}
    </span>
  );
}

function ProjectorOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName } = data.heroData;
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.55} className="bg-(--hw-bg)">
      <button
        type="button"
        onClick={onOpen}
        className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-9 px-8 text-center"
      >
        <span aria-hidden="true" className="hw-projector absolute inset-0" />
        <span className="relative">
          <span className="block text-sm text-(--hw-muted)">Vé mời dành cho</span>
          <span className="hw-display mt-1 block text-3xl text-balance">{guestName ?? "Quý khách"}</span>
        </span>
        <span className="relative text-(--hw-accent)">
          <Leader isRunning={isOpening && motionLevel === "full"} />
        </span>
        <span className="relative">
          <span className="hw-display block text-2xl text-balance">
            {groomName} &amp; {brideName}
          </span>
          <span className="mt-3 block text-sm text-(--hw-muted)">Chạm để bắt đầu chiếu</span>
        </span>
      </button>
    </OpeningCover>
  );
}

function Hero({ bars }: { bars: CinemaVariant["bars"] }) {
  const { data, guest } = useInvitation();
  const { groomName, brideName, weddingDateIso, weddingDateLabel, tagline, coverImageUrl, astrologyBadge } = data.heroData;
  const date = getVietnamDateParts(weddingDateIso);
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-end overflow-hidden bg-(--hw-bg)">
      <div className={bars === "wide" ? "absolute inset-x-0 top-[14%] h-[46%] overflow-hidden" : "absolute inset-0 overflow-hidden"}>
        {coverImageUrl ? (
          <CoverPhoto className="hw-develop h-full w-full object-[50%_25%]" />
        ) : (
          <div className="hw-projector h-full w-full" />
        )}
        {bars === "full" && (
          <div className="absolute inset-0 bg-linear-to-t from-(--hw-bg) via-(--hw-bg)/45 via-40% to-transparent" />
        )}
      </div>
      {/* The black bars close in to the shape of a cinema screen */}
      <span aria-hidden="true" className="hw-bar absolute inset-x-0 top-0 h-[7%] origin-top bg-black" />
      {bars === "wide" && (
        <p className="absolute inset-x-0 top-[8.5%] px-6 text-center text-sm text-(--hw-muted)">
          {guest ? `Suất chiếu dành cho ${guest.name}` : "Suất chiếu đặc biệt"}
        </p>
      )}
      <Reveal isFirstScreen delay={0.5} effect="blur" className="relative px-7 pb-[13%]">
        <h1 className="hw-display text-[calc(clamp(3rem,15cqw,5.6rem)*var(--hw-fit))] leading-[0.98]">
          <Letters text={groomName} delay={0.9} className="block" />
          <Letters text={brideName} delay={1.4} className="block text-(--hw-accent)" />
        </h1>
        <p className="mt-5 max-w-[36ch] text-sm leading-relaxed text-(--hw-muted)">{tagline}</p>
        <p className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-(--hw-text)/25 pt-4 text-sm">
          <span className="font-medium">
            {date ? `Khởi chiếu ${date.weekday}, ${date.day}.${date.month}.${date.year}` : weddingDateLabel}
          </span>
          {astrologyBadge && <span className="text-(--hw-muted)">{astrologyBadge}</span>}
        </p>
      </Reveal>
      <span aria-hidden="true" className="hw-bar absolute inset-x-0 bottom-0 h-[5%] origin-bottom bg-black" />
    </section>
  );
}

export default createFamily(CINEMA_PRESETS, (variant) =>
  createKitTheme({
    variant,
    tone: COPY,
    Hero: () => <Hero bars={variant.bars} />,
    design: DESIGN,
    signature: ProjectorOpening,
    waxClassName: "bg-(--hw-accent)",
  }),
);
