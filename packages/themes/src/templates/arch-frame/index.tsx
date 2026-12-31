"use client";

import * as React from "react";
import { ARCH_FRAME_PRESETS } from "../../presets/arch-frame";
import { createFamily } from "../../shared/family";
import { Flower, getFlowerHabit } from "../../shared/Flower";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { StarField } from "../../shared/StarField";
import { createKitTheme } from "../../shared/template";
import type { ArchVariant } from "../../variant";

/** Cổng vòm: the couple in an archway of a sunlit studio, with painted flowers at its foot. */

/** Openings of 300:400, all standing on the bottom edge. */
const ARCHES: Record<ArchVariant["shape"], string> = {
  round: "M0 400V150A150 150 0 0 1 300 150V400Z",
  gothic: "M0 400V176C0 98 62 36 150 0C238 36 300 98 300 176V400Z",
  ogee: "M0 400V158C0 112 34 96 70 78C108 60 136 36 150 0C164 36 192 60 230 78C266 96 300 112 300 158V400Z",
  scallop: "M0 400V176C0 132 26 106 58 100C64 40 104 0 150 0C196 0 236 40 242 100C274 106 300 132 300 176V400Z",
  moon: "M52 400V310A152 152 0 1 1 248 310V400Z",
};

const HEADING = "hw-display text-[clamp(2.2rem,10.2cqw,3.3rem)] leading-[1.24] text-balance";

const DESIGN: Omit<KitDesign, "copy" | "art"> = {
  heading: HEADING,
  panel:
    "rounded-t-full bg-(--hw-surface) px-8 pt-28 pb-11 shadow-[0_24px_44px_-30px_rgb(0_0_0/0.55)] ring-1 ring-(--hw-accent)/35",
  photo: "rounded-t-full",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "zoom",
  countdown: "row",
  story: "path",
  events: "cards",
  gallery: "coverflow",
  rsvpClassName: "hw-paper hw-tint",
};

function Archway({ shape, hasStars }: Pick<ArchVariant, "shape" | "hasStars">) {
  // Named after the shape: the same id always holds the same outline
  const id = `hw-arch-${shape}`;
  const { coverImageUrl } = useInvitation().data.heroData;
  const path = ARCHES[shape];
  return (
    <div className="relative aspect-3/4 w-full">
      <svg aria-hidden="true" viewBox="0 0 300 400" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path d={path} transform="scale(0.0033333 0.0025)" />
          </clipPath>
          <linearGradient id={`${id}-gilt`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6e3ae" />
            <stop offset=".35" stopColor="#b98a3c" />
            <stop offset=".55" stopColor="#f7e7bb" />
            <stop offset="1" stopColor="#a87729" />
          </linearGradient>
        </defs>
        {/* The wall around the opening, and the two gilt lines that follow it */}
        <path d={path} transform="translate(-20 -26.6) scale(1.1333)" className="fill-(--hw-surface) drop-shadow-[0_20px_26px_rgb(60_40_20/0.24)]" />
        <path d={path} transform="translate(-14 -18.6) scale(1.0933)" fill="none" stroke={`url(#${id}-gilt)`} strokeWidth="1.1" />
        <path d={path} transform="translate(-9 -12) scale(1.06)" fill="none" stroke={`url(#${id}-gilt)`} strokeWidth="2.6" />
      </svg>
      <div style={{ clipPath: `url(#${id})` }} className="hw-tint-strong absolute inset-0 overflow-hidden">
        {coverImageUrl ? (
          <CoverPhoto className="hw-breathe h-full w-full object-[50%_26%]" />
        ) : (
          <>
            <div className="hw-glow absolute inset-0" />
            {hasStars ? (
              <StarField className="absolute inset-0 h-full w-full" />
            ) : (
              <div className="hw-leaf-light absolute -inset-10" />
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Where a painting belongs depends on how it grows. */
function ArchFlowers({ name }: { name: ArchVariant["flower"] }) {
  if (getFlowerHabit(name) === "branch") {
    return (
      <>
        <Flower name={name} className="-top-[27%] -right-[33%] w-[86%] drop-shadow-lg" />
        <Flower name={name} className="-bottom-[13%] -left-[35%] w-[74%] rotate-180 drop-shadow-lg" />
      </>
    );
  }
  return (
    <>
      <Flower name={name} className="-bottom-[7%] -left-[31%] w-[72%] drop-shadow-lg" />
      <Flower name={name} isMirrored className="-right-[30%] -bottom-[8%] w-[60%] drop-shadow-lg" />
    </>
  );
}

function createArchTheme(variant: ArchVariant) {
  const { flower, names, shape, hasStars, hasPearls } = variant;

  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, tagline, astrologyBadge } = data.heroData;
    const line = (
      <p className="mx-auto max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance text-(--hw-muted)">
        {guest ? `Kính mời ${guest.name}` : tagline}
      </p>
    );
    const title = (
      <h1 className="hw-display text-[calc(clamp(2.5rem,12.4cqw,4rem)*var(--hw-fit))] leading-[1.16]">
        <span className="block">{groomName}</span>
        <span className="-my-[0.18em] block text-[0.52em] text-(--hw-accent)">&amp;</span>
        <span className="block">{brideName}</span>
      </h1>
    );
    return (
      <section
        className={`relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden pb-8 text-center ${
          names === "above" ? "pt-17" : "pt-[max(1.75rem,calc(var(--hw-screen)*0.042))]"
        }`}
      >
        {hasStars ? (
          <StarField className="absolute inset-0 h-full w-full opacity-70" />
        ) : (
          <div className="hw-leaf-light pointer-events-none absolute -inset-10 opacity-60" />
        )}
        <Reveal isFirstScreen className="relative z-10 px-6">
          {names === "above" ? title : line}
        </Reveal>
        <Reveal
          isFirstScreen
          delay={0.15}
          className={`relative w-[min(64cqw,calc(var(--hw-screen)*0.345))] ${names === "above" ? "mt-9 mb-8" : "mt-12 mb-9"}`}
        >
          <Archway shape={shape} hasStars={hasStars} />
          <ArchFlowers name={flower} />
          {hasPearls && (
            <img src="/art/pearls.webp" alt="" className="pointer-events-none absolute -bottom-[6%] -left-[8%] w-[116%] max-w-none" />
          )}
        </Reveal>
        <Reveal isFirstScreen delay={0.25} className="relative z-10 px-6">
          {names === "above" ? line : title}
          <DateLine className="mx-auto mt-4 w-[18.5rem] max-w-full" />
          {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </Reveal>
      </section>
    );
  }

  const isBranch = getFlowerHabit(flower) === "branch";
  return createKitTheme({
    variant,
    tone: "warm",
    Hero,
    waxClassName: "bg-(--hw-accent)",
    design: {
      ...DESIGN,
      art: {
        letter: isBranch ? (
          <Flower name={flower} isLazy className="-top-16 -right-40 w-80 opacity-90" />
        ) : (
          <Flower name={flower} isLazy className="-bottom-14 -left-24 w-72 opacity-90" />
        ),
        events: <div className="hw-leaf-light pointer-events-none absolute -inset-10 opacity-45" />,
        gift: isBranch ? (
          <Flower name={flower} isLazy isMirrored className="-top-10 -left-44 w-72 opacity-90" />
        ) : (
          <Flower name={flower} isLazy isMirrored className="-right-24 -bottom-10 w-72 opacity-95" />
        ),
      },
    },
  });
}

export default createFamily(ARCH_FRAME_PRESETS, createArchTheme);
