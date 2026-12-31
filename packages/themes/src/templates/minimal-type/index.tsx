"use client";

import * as React from "react";
import { MINIMAL_TYPE_PRESETS } from "../../presets/minimal-type";
import { getVietnamDateParts } from "../../shared/calendar";
import { createFamily } from "../../shared/family";
import { Flower, getFlowerHabit } from "../../shared/Flower";
import { useInvitation } from "../../shared/InvitationShell";
import { DateLine, ScrollCue, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { getInitial, Seal } from "../../shared/Seal";
import { createKitTheme } from "../../shared/template";
import type { TypeVariant } from "../../variant";

/** Nghệ thuật chữ: letters on good paper are the picture. The photo waits, small, on the second screen. */

const DESIGN: Omit<KitDesign, "copy" | "art"> = {
  heading: "hw-display text-[clamp(2.2rem,10.4cqw,3.3rem)] leading-[1.24] font-light text-balance",
  panel: "border-y border-(--hw-text)/20 px-4 py-11",
  photo: "",
  button: "rounded-full border border-(--hw-text) text-(--hw-text)",
  reveal: "wipe",
  countdown: "big",
  story: "centered",
  events: "poster",
  gallery: "columns",
  letterPhoto: "aspect-4/5 w-[54%] border-[10px] border-(--hw-surface) shadow-[0_18px_34px_-20px_rgb(0_0_0/0.6)]",
  rsvpClassName: "",
};

function Art({ variant }: { variant: TypeVariant }) {
  if (variant.art === "leaves") return <div className="hw-leaf-light pointer-events-none absolute -inset-10" />;
  if (variant.art !== "flower" || !variant.flower) return null;
  return getFlowerHabit(variant.flower) === "branch" ? (
    <Flower name={variant.flower} className="-top-[3%] -right-[22%] w-[92%]" />
  ) : (
    <Flower name={variant.flower} className="-bottom-[6%] -left-[25%] w-[62%]" />
  );
}

function createTypeTheme(variant: TypeVariant) {
  const { layout, art, flower } = variant;
  const isUnderBranch = art === "flower" && flower !== undefined && getFlowerHabit(flower) === "branch";

  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, weddingDateIso, weddingDateLabel, tagline, astrologyBadge } = data.heroData;
    const line = guest ? `Kính mời ${guest.name}` : tagline;
    const badge = astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>;

    // Two initials leaning into each other, with the names set small below
    if (layout === "monogram") {
      return (
        <section className="relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden px-7 pt-[calc(var(--hw-screen)*0.08)] pb-8 text-center">
          <Art variant={variant} />
          <p className="relative max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance text-(--hw-muted)">{line}</p>
          <Reveal isFirstScreen className="relative my-6 w-full">
            <p
              aria-hidden="true"
              className="hw-display relative flex justify-center text-[clamp(10rem,54cqw,18rem)] leading-[0.92] font-light text-(--hw-primary)"
            >
              <span className="-mr-[0.09em] -translate-y-[0.1em]">{getInitial(groomName)}</span>
              <span className="-ml-[0.09em] translate-y-[0.16em] text-(--hw-accent) opacity-90 mix-blend-multiply">{getInitial(brideName)}</span>
            </p>
            {art === "seal" && (
              <Seal motif="ampersand" waxClassName="bg-(--hw-accent)" className="absolute top-1/2 left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/4" />
            )}
          </Reveal>
          <Reveal isFirstScreen delay={0.2} className="relative">
            <h1 className="hw-display text-[calc(clamp(2.1rem,10cqw,3.3rem)*var(--hw-fit))] leading-[1.18] font-light">
              <span className="inline-block">{groomName}</span>
              <span className="mx-2.5 inline-block text-(--hw-accent) italic">&amp;</span>
              <span className="inline-block">{brideName}</span>
            </h1>
            <DateLine className="mx-auto mt-5 w-[18rem] max-w-full" />
            {badge}
            <ScrollCue className="mt-6 text-(--hw-muted)" />
          </Reveal>
        </section>
      );
    }

    // The two names as large as the page allows, like a poster on a wall
    if (layout === "poster") {
      const date = getVietnamDateParts(weddingDateIso);
      return (
        <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden px-6 pt-17 pb-8">
          <Art variant={variant} />
          <Reveal isFirstScreen className="relative flex justify-between gap-6 border-t border-(--hw-text)/50 pt-3 text-sm">
            <span className="max-w-[22ch] leading-relaxed text-balance">{line}</span>
            <span className="shrink-0 text-right">
              {date ? date.weekday : weddingDateLabel}
              {date && <span className="block text-(--hw-muted)">{date.time}</span>}
            </span>
          </Reveal>
          <Reveal isFirstScreen delay={0.12} className="relative my-8">
            <h1 className="hw-display text-[calc(clamp(3.6rem,19cqw,6.6rem)*var(--hw-fit))] leading-[1.04] font-light text-(--hw-primary)">
              <span className="block">{groomName}</span>
              <span className="block text-right text-[0.62em] leading-none text-(--hw-accent) italic">&amp;</span>
              <span className="block">{brideName}</span>
            </h1>
          </Reveal>
          <Reveal isFirstScreen delay={0.24} className="relative border-t border-(--hw-text)/50 pt-3 text-right">
            <p className="hw-display text-[clamp(2.4rem,12cqw,4rem)] leading-none font-light">
              {date ? `${date.day}.${date.month}` : weddingDateLabel}
            </p>
            {date && <p className="mt-1 text-sm text-(--hw-muted)">{date.year}</p>}
            {badge}
          </Reveal>
        </section>
      );
    }

    // One sweep of handwriting across the page
    return (
      <section
        className={`relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden px-5 pb-8 text-center ${
          isUnderBranch ? "pt-[calc(var(--hw-screen)*0.26)]" : "pt-[calc(var(--hw-screen)*0.09)]"
        }`}
      >
        <Art variant={variant} />
        <p className="relative max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance text-(--hw-muted)">{line}</p>
        <Reveal isFirstScreen className="relative my-8 w-full">
          <h1 className="hw-display text-[calc(clamp(3.4rem,17cqw,5.8rem)*var(--hw-fit))] leading-[1.2] text-(--hw-primary)">
            <span className="block pr-[8%]">{groomName}</span>
            <span className="-my-2 block text-[0.5em] text-(--hw-accent)">&amp;</span>
            <span className="block pl-[8%]">{brideName}</span>
          </h1>
        </Reveal>
        <Reveal isFirstScreen delay={0.2} className="relative">
          {art === "seal" && <Seal motif="wreath" waxClassName="bg-(--hw-accent)" className="mx-auto mb-5 h-20 w-20" />}
          <DateLine className="mx-auto w-[18rem] max-w-full" />
          {badge}
          <ScrollCue className="mt-6 text-(--hw-muted)" />
        </Reveal>
      </section>
    );
  }

  return createKitTheme({
    variant,
    tone: "warm",
    Hero,
    waxClassName: "bg-(--hw-accent)",
    design: {
      ...DESIGN,
      art: {
        letter: art === "leaves" ? <div className="hw-leaf-light pointer-events-none absolute -inset-10 opacity-70" /> : undefined,
        gift: flower && (
          <Flower
            name={flower}
            isLazy
            isMirrored={getFlowerHabit(flower) !== "branch"}
            className={getFlowerHabit(flower) === "branch" ? "-top-14 -right-40 w-72" : "-right-24 -bottom-10 w-72"}
          />
        ),
      },
    },
  });
}

export default createFamily(MINIMAL_TYPE_PRESETS, createTypeTheme);
