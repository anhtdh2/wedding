"use client";

import * as React from "react";
import { IMPERIAL_LACQUER_PRESETS } from "../../presets/imperial-lacquer";
import { getVietnamDateParts } from "../../shared/calendar";
import { createFamily } from "../../shared/family";
import { FamilyColumns } from "../../shared/FamilyColumns";
import { Flower, getFlowerHabit } from "../../shared/Flower";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { CardFrame } from "../../shared/ornaments";
import { Seal } from "../../shared/Seal";
import { createKitTheme } from "../../shared/template";
import type { LacquerVariant } from "../../variant";

/** Sơn mài cung đình: polished lacquer, flowers in leaf gold, and the double joy both families expect. */

const HEADING = "hw-display hw-metal text-[clamp(2.3rem,10.8cqw,3.4rem)] leading-[1.3] text-balance";

const DESIGN: Omit<KitDesign, "copy" | "art"> = {
  heading: HEADING,
  panel:
    "hw-lacquer rounded-xl bg-(--hw-surface) px-6 py-11 shadow-[0_22px_40px_-24px_rgb(0_0_0/0.75)] ring-1 ring-(--hw-accent)/60 outline outline-offset-[-9px] outline-(--hw-accent)/40",
  photo: "rounded-lg ring-2 ring-(--hw-accent)/70",
  button: "hw-gold hw-shine rounded-full text-neutral-900! shadow-lg",
  reveal: "wipe",
  countdown: "flip",
  story: "centered",
  events: "doors",
  gallery: "mosaic",
  rsvpClassName: "",
};

/** "Nhằm ngày 9 tháng 2 năm Đinh Mùi", taken from the ceremony on the day of the wedding. */
function LunarDate() {
  const { events, heroData } = useInvitation().data;
  const day = (iso: string) => {
    const date = getVietnamDateParts(iso);
    return date && `${date.day}/${date.month}/${date.year}`;
  };
  const lunar = events.find((event) => event.lunarDateLabel && day(event.dateIso) === day(heroData.weddingDateIso));
  if (!lunar) return null;
  return <p className="mt-2 text-sm text-(--hw-muted)">Nhằm ngày {lunar.lunarDateLabel}</p>;
}

const joy = (className: string) => (
  <span className={`relative block ${className}`}>
    <Seal motif="joy" waxClassName="hw-gold" />
  </span>
);

/** Gold flowers on both sides of the bottom edge, or a branch across the top. */
function GoldFlowers({ name }: { name: LacquerVariant["flower"] }) {
  const habit = getFlowerHabit(name);
  if (habit === "branch") {
    return (
      <>
        <Flower name={name} className="-top-[4%] -right-[36%] w-[70%]" />
        <Flower name={name} className="-bottom-[4%] -left-[40%] w-[64%] rotate-180" />
      </>
    );
  }
  if (habit === "floor") {
    return (
      <>
        <Flower name={name} className="-bottom-[7%] -left-[42%] w-[80%]" />
        <Flower name={name} isMirrored className="-right-[44%] -bottom-[8%] w-[78%]" />
      </>
    );
  }
  return (
    <>
      <Flower name={name} className="-bottom-[6%] -left-[27%] w-[62%]" />
      <Flower name={name} isMirrored className="-right-[29%] -bottom-[7%] w-[56%]" />
    </>
  );
}

function createLacquerTheme(variant: LacquerVariant) {
  const { flower, layout } = variant;
  const habit = getFlowerHabit(flower);
  // Flowers that grow along the bottom edge lift the date clear of them
  const bottom = habit === "floor" ? "pb-24" : habit === "corner" ? "pb-20" : "pb-20";

  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;
    const line = (
      <p className="mx-auto max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
        {guest ? `Kính mời ${guest.name}` : tagline}
      </p>
    );
    const title = (
      <h1 className="hw-display hw-metal text-[calc(clamp(2.7rem,13cqw,4.2rem)*var(--hw-fit))] leading-[1.2]">
        <span className="block">{groomName}</span>
        <span className="-my-2 block text-[0.48em]">&amp;</span>
        <span className="block">{brideName}</span>
      </h1>
    );
    const date = (
      <>
        <DateLine className="mx-auto w-[17.5rem] max-w-full" />
        <LunarDate />
        {astrologyBadge && <p className="mt-1 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </>
    );

    if (layout === "moon") {
      return (
        <section className={`relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden text-center ${bottom} ${habit === "branch" ? "pt-28" : "pt-10"}`}>
          <GoldFlowers name={flower} />
          <CardFrame />
          <div className="relative px-10">{line}</div>
          <Reveal isFirstScreen className="relative mt-5 w-[min(66cqw,calc(var(--hw-screen)*0.35))]">
            {coverImageUrl ? (
              <>
                <span className="hw-gold absolute -inset-2 rounded-full shadow-2xl" />
                <span className="absolute -inset-1 rounded-full bg-(--hw-bg)" />
                <CoverPhoto className="relative aspect-square w-full rounded-full object-[50%_22%]" />
                <span className="absolute -bottom-11 left-1/2 -translate-x-1/2">{joy("h-24 w-24")}</span>
              </>
            ) : (
              joy("mx-auto aspect-square w-[82%]")
            )}
          </Reveal>
          <Reveal isFirstScreen delay={0.2} className={`relative px-9 ${coverImageUrl ? "mt-14" : "mt-6"}`}>
            {title}
            <div className="mt-4">{date}</div>
          </Reveal>
        </section>
      );
    }

    if (layout === "scroll") {
      return (
        <section className={`relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden text-center ${bottom}`}>
          <GoldFlowers name={flower} />
          {coverImageUrl ? (
            <div className="relative mx-5 h-[calc(var(--hw-screen)*0.38)]">
              {/* A hanging scroll: gold rods above and below the picture */}
              <CoverPhoto className="h-full w-full object-[50%_24%]" />
              <span className="absolute inset-0 ring-1 ring-(--hw-accent) ring-inset" />
              <span className="hw-gold absolute -inset-x-2.5 -bottom-1.5 h-3 rounded-full shadow-lg" />
              <span className="absolute -bottom-13 left-1/2 -translate-x-1/2">{joy("h-24 w-24")}</span>
            </div>
          ) : (
            <div className="relative mt-[calc(var(--hw-screen)*0.1)]">{joy("mx-auto h-52 w-52")}</div>
          )}
          <Reveal isFirstScreen className={`relative px-6 ${coverImageUrl ? "mt-14" : "mt-4"}`}>
            <FamilyColumns className="mx-auto mb-6 max-w-md" labelClassName="hw-display text-xl text-(--hw-accent)" />
            {title}
          </Reveal>
          <Reveal isFirstScreen delay={0.2} className="relative mt-3 px-6">
            {date}
          </Reveal>
        </section>
      );
    }

    return (
      <section className={`relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden pt-9 text-center ${bottom}`}>
        <GoldFlowers name={flower} />
        <CardFrame />
        <Reveal isFirstScreen className="relative px-9">
          {joy("mx-auto h-24 w-24")}
          <div className="mt-2">{line}</div>
          <div className="mt-2">{title}</div>
        </Reveal>
        {coverImageUrl && (
          <Reveal isFirstScreen delay={0.15} className="relative mt-5 h-[calc(var(--hw-screen)*0.34)] w-[56%]">
            <span className="hw-gold absolute -inset-1.5 [clip-path:polygon(14%_0,86%_0,100%_10%,100%_90%,86%_100%,14%_100%,0_90%,0_10%)]" />
            <CoverPhoto className="relative h-full w-full object-[50%_24%] [clip-path:polygon(14%_0,86%_0,100%_10%,100%_90%,86%_100%,14%_100%,0_90%,0_10%)]" />
          </Reveal>
        )}
        <Reveal isFirstScreen delay={0.25} className="relative mt-5 px-9">
          {date}
        </Reveal>
      </section>
    );
  }

  const place = habit === "branch" ? "-top-14" : habit === "floor" ? "-bottom-16" : "-bottom-12";
  return createKitTheme({
    variant,
    tone: "formal",
    Hero,
    waxClassName: "hw-gold",
    backdrop: <div className="hw-lacquer pointer-events-none absolute inset-0" />,
    door: (
      <div className="absolute inset-0">
        <div className="hw-lacquer absolute inset-0" />
        <CardFrame />
      </div>
    ),
    design: {
      ...DESIGN,
      art: {
        letter: <Flower name={flower} isLazy className={`w-80 opacity-80 ${habit === "branch" ? "-bottom-10 -left-40 rotate-180" : `-left-28 ${place}`}`} />,
        rsvp: (
          <div className="hw-joy absolute top-1/2 left-1/2 aspect-square w-72 -translate-x-1/2 -translate-y-1/2 bg-(--hw-accent) opacity-[0.09]" />
        ),
        gift: <Flower name={flower} isLazy isMirrored={habit !== "branch"} className={`w-80 opacity-85 ${habit === "branch" ? "-right-44" : "-right-28"} ${place}`} />,
      },
    },
  });
}

export default createFamily(IMPERIAL_LACQUER_PRESETS, createLacquerTheme);
