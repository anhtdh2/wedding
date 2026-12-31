"use client";

import * as React from "react";
import { SPLIT_EDITORIAL_PRESETS } from "../../presets/split-editorial";
import { getVietnamDateParts } from "../../shared/calendar";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { createKitTheme } from "../../shared/template";
import type { SplitVariant } from "../../variant";

/** Trang đôi: a page of a lifestyle magazine, split off-center between one large photo and a band of paper. */

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.3rem,11cqw,3.6rem)] leading-[1.16] font-light text-balance",
  panel: "border-t border-(--hw-text)/40 bg-(--hw-surface) px-6 py-10",
  photo: "",
  button: "bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "slide",
  countdown: "big",
  story: "spread",
  events: "poster",
  gallery: "pages",
  rsvpClassName:
    "bg-(--hw-primary) text-(--hw-on-primary) [&_button]:bg-(--hw-on-primary) [&_button]:text-(--hw-primary)",
};

function Photo({ className }: { className: string }) {
  const { coverImageUrl } = useInvitation().data.heroData;
  return (
    <div className={`overflow-hidden ${className}`}>
      {coverImageUrl ? (
        <CoverPhoto className="hw-breathe h-full w-full object-[50%_28%]" />
      ) : (
        <div className="hw-tint-strong relative h-full w-full overflow-hidden">
          <div className="hw-leaf-light absolute -inset-10" />
        </div>
      )}
    </div>
  );
}

/** Day, month, year on three lines, like the number of an issue. */
function StackedDate({ className = "" }: { className?: string }) {
  const { weddingDateIso, weddingDateLabel } = useInvitation().data.heroData;
  const date = getVietnamDateParts(weddingDateIso);
  if (!date) return <p className={className}>{weddingDateLabel}</p>;
  return (
    <p aria-label={weddingDateLabel} className={`hw-display leading-[1.02] font-light ${className}`}>
      {[date.day, date.month, date.year.slice(-2)].map((part, index) => (
        <span key={index} className="block border-t border-current/40 py-1.5">
          {part}
        </span>
      ))}
    </p>
  );
}

function createSplitTheme(variant: SplitVariant) {
  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, weddingDateLabel, tagline, astrologyBadge } = data.heroData;
    const line = guest ? `Gửi ${guest.name}` : tagline;

    if (variant.layout === "side") {
      // Length of the longer line in ems, so that it always fits between the date and the greeting
      const spine = Math.max(groomName.length, brideName.length + 2) * 0.5;
      return (
        <section className="relative grid min-h-(--hw-screen) grid-cols-[1fr_1.6fr] overflow-hidden">
          <Reveal isFirstScreen className="relative z-10 flex flex-col justify-between py-8 pl-5">
            <StackedDate className="w-14 text-4xl" />
            {/* Read from the bottom up, like the spine of a book */}
            <h1
              style={{ fontSize: `min(clamp(2.9rem, calc(var(--hw-screen) * 0.061), 4.2rem), calc((var(--hw-screen) - 19.5rem) / ${spine}))` }}
              className="hw-display -my-4 rotate-180 self-center leading-[1.12] font-light whitespace-nowrap [writing-mode:vertical-rl]"
            >
              <span className="block">{groomName}</span>
              <span className="block">
                <span className="text-(--hw-accent) italic">&amp;</span> {brideName}
              </span>
            </h1>
            <p className="pr-3 text-xs leading-relaxed text-(--hw-muted)">
              {line}
              {astrologyBadge && <span className="mt-1 block">{astrologyBadge}</span>}
            </p>
          </Reveal>
          <Photo className="h-(--hw-screen)" />
        </section>
      );
    }

    if (variant.layout === "base") {
      return (
        <section className="relative flex min-h-(--hw-screen) flex-col overflow-hidden">
          <Photo className="h-[calc(var(--hw-screen)*0.64)] shrink-0" />
          <Reveal isFirstScreen className="grid flex-1 grid-cols-[1fr_auto] items-end gap-x-5 px-6 pt-6 pb-8">
            <h1 className="hw-display self-start text-[calc(clamp(2.3rem,10.8cqw,3.9rem)*var(--hw-fit))] leading-[1.12] font-light">
              <span className="block">{groomName}</span>
              <span className="block">
                <span className="mr-[0.2em] text-[0.72em] text-(--hw-accent) italic">&amp;</span>
                {brideName}
              </span>
            </h1>
            <StackedDate className="w-12 self-start text-center text-3xl text-(--hw-accent)" />
            <p className="col-span-2 mt-4 border-t border-(--hw-text)/30 pt-3 text-sm leading-relaxed text-(--hw-muted)">
              {line}
              {astrologyBadge && <span className="block text-xs">{astrologyBadge}</span>}
            </p>
          </Reveal>
        </section>
      );
    }

    return (
      <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden pb-8">
        {/* The band of color the page is bound on */}
        <span aria-hidden="true" className="absolute inset-y-0 right-0 w-[38%] bg-(--hw-primary)" />
        <Reveal isFirstScreen className="relative px-6 pt-9">
          <p className="max-w-[24ch] pr-3 text-sm leading-relaxed text-(--hw-muted)">{line}</p>
        </Reveal>
        <Reveal isFirstScreen delay={0.12} className="relative mt-5 ml-6">
          <Photo className="h-[calc(var(--hw-screen)*0.58)] w-full" />
        </Reveal>
        <Reveal isFirstScreen delay={0.22} className="relative mt-6 w-[62%] pl-6">
          <h1 className="hw-display text-[calc(clamp(2.1rem,9.8cqw,3.6rem)*var(--hw-fit))] leading-[1.12] font-light">
            <span className="block">{groomName}</span>
            <span className="block">
              <span className="mr-[0.2em] text-[0.8em] text-(--hw-accent) italic">&amp;</span>
              {brideName}
            </span>
          </h1>
          {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </Reveal>
        <p className="hw-display absolute right-0 bottom-9 w-[38%] text-center text-lg text-(--hw-on-primary)">{weddingDateLabel}</p>
      </section>
    );
  }

  return createKitTheme({ variant, tone: "magazine", Hero, design: DESIGN });
}

export default createFamily(SPLIT_EDITORIAL_PRESETS, createSplitTheme);
