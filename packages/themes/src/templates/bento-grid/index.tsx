"use client";

import * as React from "react";
import { Heart, MapPin } from "lucide-react";
import { BENTO_GRID_PRESETS } from "../../presets/bento-grid";
import { buildMonthGrid, getVietnamDateParts } from "../../shared/calendar";
import { createFamily } from "../../shared/family";
import { Flower, getFlowerHabit } from "../../shared/Flower";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { createKitTheme } from "../../shared/template";
import type { BentoVariant } from "../../variant";

/** Ô ảnh: photo, date, names and place, each in a tile of its own, like the home screen of a phone. */

const TILE = "relative overflow-hidden rounded-[1.75rem]";
const PAPER_TILE = `${TILE} bg-(--hw-surface) shadow-[0_10px_24px_-18px_rgb(0_0_0/0.5)]`;
const COLOR_TILE = `${TILE} bg-(--hw-primary) text-(--hw-on-primary)`;

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.1rem,9.6cqw,3rem)] leading-[1.25] text-balance",
  panel: "rounded-[1.75rem] bg-(--hw-surface) px-6 py-8 shadow-[0_10px_24px_-18px_rgb(0_0_0/0.5)]",
  photo: "rounded-[1.4rem]",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "swing",
  countdown: "flip",
  story: "timeline",
  events: "tickets",
  gallery: "tiles",
  rsvpClassName: "mx-4 rounded-[2rem] bg-(--hw-primary) text-(--hw-on-primary) [&_button]:bg-(--hw-surface) [&_button]:text-(--hw-text)",
};

function PhotoTile({ flower, className }: { flower: BentoVariant["flower"]; className: string }) {
  const { coverImageUrl } = useInvitation().data.heroData;
  return (
    <div className={`hw-tint-strong ${TILE} ${className}`}>
      {coverImageUrl ? (
        <CoverPhoto className="hw-breathe absolute inset-0 h-full w-full object-[50%_28%]" />
      ) : (
        <Flower
          name={flower}
          className={getFlowerHabit(flower) === "branch" ? "top-[4%] right-[-6%] w-[96%]" : "bottom-[-4%] left-[-6%] w-[96%]"}
        />
      )}
    </div>
  );
}

/** The day, as large as an app icon. */
function DateTile({ className = "" }: { className?: string }) {
  const { heroData } = useInvitation().data;
  const date = getVietnamDateParts(heroData.weddingDateIso);
  return (
    <div className={`flex flex-col items-center justify-center text-center ${COLOR_TILE} ${className}`}>
      {date ? (
        <>
          <span className="text-sm">{date.weekday}</span>
          <span className="text-[clamp(3.2rem,17cqw,5rem)] leading-none font-semibold tracking-tight tabular-nums">{date.day}</span>
          <span className="mt-1 text-sm">
            Tháng {date.month}, {date.year}
          </span>
        </>
      ) : (
        <span className="px-3">{heroData.weddingDateLabel}</span>
      )}
    </div>
  );
}

/** The month at a glance, with a heart on the day. */
function MonthTile({ className = "" }: { className?: string }) {
  const grid = buildMonthGrid(useInvitation().data.heroData.weddingDateIso);
  if (!grid) return <div className={`${PAPER_TILE} ${className}`} />;
  return (
    <div className={`flex flex-col justify-center px-3.5 py-3 ${PAPER_TILE} ${className}`}>
      <p className="mb-1.5 text-center text-sm font-semibold">Tháng {grid.month}</p>
      <div aria-hidden="true" className="grid grid-cols-7 gap-y-0.5 text-center text-[10px] leading-[1.7] tabular-nums">
        {grid.weeks.flat().map((day, index) => (
          <span key={index} className={`relative ${day === grid.weddingDay ? "font-bold text-(--hw-on-primary)" : "text-(--hw-muted)"}`}>
            {day === grid.weddingDay && (
              <Heart
                className="hw-heartbeat absolute top-1/2 left-1/2 -mt-[11px] -ml-[11px] h-[22px] w-[22px] fill-(--hw-primary) text-(--hw-primary)"
                strokeWidth={0}
              />
            )}
            <span className="relative">{day}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function NamesTile({ className = "", isWide = false }: { className?: string; isWide?: boolean }) {
  const { groomName, brideName } = useInvitation().data.heroData;
  return (
    <div className={`flex items-center justify-center px-4 text-center ${PAPER_TILE} ${className}`}>
      <h1
        className={`hw-display leading-[1.2] text-(--hw-primary) ${isWide ? "text-[calc(clamp(2.2rem,11cqw,3.4rem)*var(--hw-fit))]" : "text-[calc(clamp(1.7rem,8.4cqw,2.7rem)*var(--hw-fit))]"}`}
      >
        <span className={isWide ? "inline-block" : "block"}>{groomName}</span>
        <span className={`text-[0.7em] text-(--hw-accent) ${isWide ? "mx-2 inline-block" : "-my-1 block"}`}>&amp;</span>
        <span className={isWide ? "inline-block" : "block"}>{brideName}</span>
      </h1>
    </div>
  );
}

function PlaceTile({ className = "" }: { className?: string }) {
  const { events, heroData } = useInvitation().data;
  const venue = events.at(-1)?.venueName;
  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${PAPER_TILE} ${className}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--hw-primary) text-(--hw-on-primary)">
        <MapPin className="h-5 w-5" />
      </span>
      <p className="min-w-0 text-sm leading-snug font-medium text-balance">{venue || heroData.weddingDateLabel}</p>
    </div>
  );
}

function createBentoTheme(variant: BentoVariant) {
  const { flower, layout } = variant;
  const art = (className: string, isMirrored = false) => (
    <Flower
      name={flower}
      isLazy
      isMirrored={isMirrored}
      className={`${className} ${getFlowerHabit(flower) === "branch" ? "-top-14" : "-bottom-8"}`}
    />
  );

  function Hero() {
    const { data, guest } = useInvitation();
    const { tagline, astrologyBadge } = data.heroData;
    return (
      <section className="flex min-h-(--hw-screen) flex-col gap-3 px-3.5 pt-[max(1rem,env(safe-area-inset-top))] pb-6">
        <p className="mx-auto flex min-h-13 max-w-[min(30ch,calc(100cqw-8rem))] items-center text-center text-sm leading-snug font-medium text-balance text-(--hw-muted)">
          {guest ? `${guest.name} ơi, mời bạn!` : tagline}
        </p>
        {layout === "stack" && (
          <Reveal isFirstScreen className="grid flex-1 grid-cols-2 grid-rows-[1fr_auto_auto] gap-3">
            <PhotoTile flower={flower} className="col-span-2 min-h-[calc(var(--hw-screen)*0.44)]" />
            <NamesTile className="min-h-[9.5rem] py-4" />
            <DateTile />
            <PlaceTile className="col-span-2" />
          </Reveal>
        )}
        {layout === "tower" && (
          <Reveal isFirstScreen className="grid flex-1 grid-cols-[1.55fr_1fr] grid-rows-[1fr_1fr_auto_auto] gap-3">
            <PhotoTile flower={flower} className="row-span-2 min-h-[calc(var(--hw-screen)*0.5)]" />
            <DateTile />
            <MonthTile />
            <NamesTile isWide className="col-span-2 py-6" />
            <PlaceTile className="col-span-2" />
          </Reveal>
        )}
        {layout === "center" && (
          <Reveal isFirstScreen className="grid flex-1 grid-cols-2 grid-rows-[auto_1fr_auto] gap-3">
            <NamesTile isWide className="col-span-2 py-6" />
            <PhotoTile flower={flower} className="col-span-2 min-h-[calc(var(--hw-screen)*0.4)]" />
            <MonthTile className="min-h-[10rem]" />
            <div className="grid grid-rows-[1fr_auto] gap-3">
              <DateTile className="py-3" />
              <PlaceTile />
            </div>
          </Reveal>
        )}
        {astrologyBadge && <p className="text-center text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </section>
    );
  }

  return createKitTheme({
    variant,
    tone: "playful",
    Hero,
    design: {
      ...DESIGN,
      art: { letter: art("-left-24 w-64"), gift: art("-right-36 w-64", true) },
    },
  });
}

export default createFamily(BENTO_GRID_PRESETS, createBentoTheme);
