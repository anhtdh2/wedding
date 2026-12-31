"use client";

import * as React from "react";
import { m } from "framer-motion";
import { INK_WASH_PRESETS } from "../../presets/ink-wash";
import { getVietnamDateParts } from "../../shared/calendar";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/invitation-context";
import { CoverPhoto, ScrollCue, type KitDesign } from "../../shared/kit";
import { Letters, Reveal } from "../../shared/motion";
import { OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { PhotoButton } from "../../shared/parts";
import { createKitTheme } from "../../shared/template";
import type { InkVariant } from "../../variant";

/** Thủy mặc: one drop of ink spreads through wet paper, and mountains, a boat and the couple come out of it. */

const COPY = {
  letter: "Nhân ngày lành tháng tốt, xin mời bạn tới dự lễ thành hôn của",
  story: "Bến cũ, thuyền xưa",
  events: "Ngày lành",
  gallery: "Tranh cuộn",
  rsvp: "Mời bạn ghé lại",
  rsvpNote: "Trà đã pha, chỗ đã để dành. Bạn nhắn một lời để hai đứa mừng.",
  guestbook: "Đề vài chữ",
  gift: "Chút lòng thơm thảo",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.1rem,10cqw,3.2rem)] leading-[1.3] text-balance",
  panel: "px-4 py-8",
  photo: "hw-ink-edge",
  button: "bg-(--hw-accent) text-(--hw-bg)!",
  reveal: "blur",
  countdown: "row",
  story: "offset",
  events: "cards",
  gallery: "strip",
  rsvpClassName: "",
};

const RIDGES = [
  "M0 74C30 60 44 34 66 26S96 52 116 44 146 8 168 14 196 48 220 40 262 22 300 58V120H0Z",
  "M0 92C36 82 58 58 88 60S128 86 160 72 214 46 240 60 278 88 300 80V120H0Z",
  "M0 108C50 98 92 90 134 100S238 98 300 104V120H0Z",
];

/** Ridges fading into mist, each drifting at its own pace. */
function Mountains({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="none" className={`pointer-events-none text-(--hw-primary) ${className}`}>
      <defs>
        <linearGradient id="hw-ink-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.75" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {RIDGES.map((ridge, index) => (
        <path key={ridge} d={ridge} fill="url(#hw-ink-mist)" opacity={0.4 + index * 0.25} className={`hw-ridge hw-ridge-${index}`} />
      ))}
    </svg>
  );
}

/** Two people under one hat, on one boat. */
function Boat({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 50" className={`text-(--hw-primary) ${className}`}>
      <g className="hw-bob" fill="currentColor">
        <path d="M6 32c22 10 82 12 108-4-8 14-30 18-54 18S16 42 6 32Z" />
        <path d="M34 34c0-14 40-14 42 0Z" opacity="0.75" />
        <path d="M84 32c0-6 2-9 5-9s4 3 4 7l-1 3Z" />
        <path d="M80 23c4-6 14-6 18 0Z" />
        <path d="M95 18 104 44" stroke="currentColor" strokeWidth="0.8" />
      </g>
      <path d="M10 47c16 2 28-2 44 0s34 1 52-1" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.5" />
    </svg>
  );
}

/** The couple's initials, cut in a red stamp. */
function Chop({ className = "" }: { className?: string }) {
  const { groomName, brideName } = useInvitation().data.heroData;
  const initials = [groomName, brideName].map((name) => name.trim().split(" ").at(-1)?.[0] ?? "");
  return (
    <span
      aria-hidden="true"
      className={`hw-chop hw-display flex h-15 w-15 flex-col items-center justify-center rounded-md bg-(--hw-accent) text-xl leading-none text-(--hw-bg) ${className}`}
    >
      <span>{initials[0]}</span>
      <span>{initials[1]}</span>
    </span>
  );
}

function Hero({ composition }: { composition: InkVariant["composition"] }) {
  const { data, guest } = useInvitation();
  const { groomName, brideName, weddingDateIso, weddingDateLabel, tagline, coverImageUrl, astrologyBadge } = data.heroData;
  const date = getVietnamDateParts(weddingDateIso);
  const isMoon = composition === "moon";
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col overflow-hidden px-7 pt-[calc(var(--hw-screen)*0.06)] pb-7">
      <div className={`relative mx-auto w-full flex-1 ${isMoon ? "flex max-w-md items-center justify-center" : ""}`}>
        {coverImageUrl ? (
          <CoverPhoto
            className={`hw-ink-in ${isMoon ? "aspect-square w-[86%] rounded-full object-[50%_20%]" : "hw-ink-edge absolute inset-0 h-full w-full object-[50%_25%]"}`}
          />
        ) : (
          <div className="hw-ink-in hw-tint-strong mx-auto aspect-square w-[80%] rounded-full" />
        )}
        <Chop className={isMoon ? "absolute top-[8%] right-[2%]" : "absolute top-5 right-1"} />
      </div>
      <Mountains className="absolute inset-x-0 bottom-[23%] h-[30%] w-full" />
      <Boat className="hw-sail absolute bottom-[38%] left-[6%] w-24" />
      <div className="relative pt-16">
        <h1 className="hw-display text-[calc(clamp(2.7rem,13.4cqw,4.4rem)*var(--hw-fit))] leading-[1.12] text-(--hw-primary)">
          <Letters text={groomName} delay={0.9} step={0.07} className="block" />
          <Letters text={brideName} delay={1.5} step={0.07} className="block pl-[14%]" />
        </h1>
        <Reveal isFirstScreen delay={1.4} className="mt-5 flex items-end justify-between gap-6 border-t border-(--hw-primary)/30 pt-4 text-sm">
          <p className="max-w-[24ch] leading-relaxed text-(--hw-muted)">{guest ? `Kính mời ${guest.name}` : tagline}</p>
          <p className="shrink-0 text-right">
            <span className="hw-display block text-2xl leading-tight">{date ? `${date.day} tháng ${date.month}` : weddingDateLabel}</span>
            <span className="text-(--hw-muted)">{astrologyBadge ?? date?.year}</span>
          </p>
        </Reveal>
        <ScrollCue className="mt-4 text-(--hw-muted)" />
      </div>
    </section>
  );
}

const DROPS = [
  { left: "50%", top: "50%", size: "46vmax", delay: 0 },
  { left: "22%", top: "30%", size: "30vmax", delay: 0.18 },
  { left: "80%", top: "68%", size: "34vmax", delay: 0.26 },
  { left: "74%", top: "20%", size: "26vmax", delay: 0.36 },
];

function InkOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName } = data.heroData;
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.35} className="hw-paper bg-(--hw-bg)">
      <button
        type="button"
        onClick={onOpen}
        className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center px-8 text-center"
      >
        {DROPS.map((drop) => (
          <m.span
            key={drop.left}
            aria-hidden="true"
            variants={{ closed: { scale: 0, opacity: 0.9 }, opening: { scale: 3.2, opacity: 0.95 } }}
            transition={{ duration: 1.6, delay: drop.delay, ease: [0.3, 0, 0.3, 1] }}
            style={{ left: drop.left, top: drop.top, width: drop.size, height: drop.size, marginLeft: `calc(${drop.size} / -2)`, marginTop: `calc(${drop.size} / -2)` }}
            className="hw-ink-drop absolute"
          />
        ))}
        <span className="text-(--hw-muted)">Kính mời</span>
        <span className="hw-display mt-1 text-4xl leading-snug text-balance">{guestName ?? "Quý khách"}</span>
        <span className="relative my-12 flex h-24 w-24 items-center justify-center">
          <span aria-hidden="true" className="hw-ripple absolute inset-0 rounded-full border border-(--hw-primary)/50" />
          <span aria-hidden="true" style={{ animationDelay: "1.2s" }} className="hw-ripple absolute inset-0 rounded-full border border-(--hw-primary)/50" />
          <span aria-hidden="true" className="hw-ink-drop h-9 w-9" />
        </span>
        <span className="hw-display text-2xl text-balance">
          {groomName} và {brideName}
        </span>
        <span className="mt-3 text-sm text-(--hw-muted)">Chạm vào giọt mực</span>
      </button>
    </OpeningCover>
  );
}

/** A painting on silk that unrolls between its two rods. */
function Scroll() {
  const { gallery } = useInvitation().data;
  if (gallery.length === 0) return null;
  return (
    <section className="py-20">
      <h2 className={`px-7 text-center ${DESIGN.heading}`}>{COPY.gallery}</h2>
      <div className="hw-scroll relative mx-6 mt-12">
        <span aria-hidden="true" className="relative z-10 -mx-2 block h-4 rounded-full bg-(--hw-primary) shadow-lg" />
        <div className="hw-scroll-sheet hw-paper bg-(--hw-surface) shadow-[0_20px_40px_-24px_rgb(0_0_0/0.5)]">
          <div className="space-y-12 px-5 py-10">
            {gallery.map((image, index) => (
              <figure key={image.id} className={index % 2 ? "pl-[16%]" : "pr-[16%]"}>
                <PhotoButton
                  image={index % 3 === 1 ? { ...image, aspectRatio: "square" } : image}
                  index={index}
                  isLarge
                  className={`w-full ${index % 3 === 1 ? "rounded-full" : "hw-ink-edge"}`}
                />
                {image.caption && <figcaption className="hw-display mt-3 text-center text-lg">{image.caption}</figcaption>}
              </figure>
            ))}
          </div>
          <span aria-hidden="true" className="-mx-2 block h-4 rounded-full bg-(--hw-primary) shadow-lg" />
        </div>
      </div>
    </section>
  );
}

const SECTIONS = { gallery: Scroll };

export default createFamily(INK_WASH_PRESETS, (variant) =>
  createKitTheme({
    variant,
    tone: COPY,
    Hero: () => <Hero composition={variant.composition} />,
    design: {
      ...DESIGN,
      art: {
        letter: <Mountains className="absolute inset-x-0 bottom-0 h-40 w-full opacity-60" />,
        rsvp: (
          <>
            <Mountains className="absolute inset-x-0 bottom-0 h-56 w-full" />
            <Boat className="hw-sail absolute bottom-3 left-[12%] w-28" />
          </>
        ),
      },
    },
    sections: SECTIONS,
    signature: InkOpening,
    waxClassName: "bg-(--hw-accent)",
  }),
);
