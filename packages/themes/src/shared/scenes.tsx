"use client";

import * as React from "react";
import type { WeddingContent } from "../schema";
import { getVietnamDateParts } from "./calendar";
import { useInvitation } from "./invitation-context";
import { Reveal, useMotionLevel } from "./motion";
import { EventActions, PhotoButton, type IndexedEvent } from "./parts";
import { useCountdown } from "./use-countdown";

/*
 * Ways to tell the same content: counting down, the couple's story, the ceremonies, the album. A theme picks
 * a set nobody else has. Motion tied to scrolling lives in theme.css, so a browser that cannot do it, or a
 * guest who asked for less of it, gets the same content standing still.
 */

export interface SceneLook {
  /** Classes around a card. */
  panel: string;
  /** Classes that shape a photo: corners, borders. */
  photo: string;
}

type Chapter = WeddingContent["loveStory"][number];

/* ---------------------------------- Counting down ---------------------------------- */

const pad = (value: number) => String(value).padStart(2, "0");

export type CountdownFace = "row" | "rings" | "flip" | "big";

const RING_LENGTH = 100;

/** Days, hours, minutes and seconds left. The server and the browser render at different seconds. */
export function CountdownFaces({ face, className = "" }: { face: CountdownFace; className?: string }) {
  const units = useCountdown(useInvitation().data.heroData.weddingDateIso);

  if (face === "big") {
    const [days, ...rest] = units;
    return (
      <div className={`text-center ${className}`}>
        <p className="text-sm text-(--hw-muted)">Còn đúng</p>
        <p suppressHydrationWarning className="hw-display text-[clamp(6rem,38cqw,12rem)] leading-[0.95] text-(--hw-accent)">
          {days!.value}
        </p>
        <p suppressHydrationWarning className="text-sm tabular-nums text-(--hw-muted)">
          ngày, {rest.map((unit) => `${pad(unit.value)} ${unit.label.toLowerCase()}`).join(" ")}
        </p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-4 text-center ${face === "row" ? "divide-x divide-(--hw-text)/15" : "gap-3"} ${className}`}>
      {units.map((unit) => (
        <p key={unit.label} className="relative">
          {face === "rings" && (
            <span className="relative mx-auto mb-1.5 flex aspect-square w-full max-w-20 items-center justify-center">
              <svg aria-hidden="true" viewBox="0 0 40 40" className="absolute inset-0 -rotate-90 text-(--hw-accent)">
                <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
                <circle
                  suppressHydrationWarning
                  cx="20"
                  cy="20"
                  r="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  pathLength={RING_LENGTH}
                  strokeDasharray={RING_LENGTH}
                  strokeDashoffset={RING_LENGTH * (1 - unit.progress)}
                  className="transition-[stroke-dashoffset] duration-700"
                />
              </svg>
              <span suppressHydrationWarning className="hw-display text-2xl">
                {pad(unit.value)}
              </span>
            </span>
          )}
          {face === "flip" && (
            <span className="relative mb-1.5 flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl bg-(--hw-primary) text-(--hw-on-primary) shadow-[0_12px_20px_-12px_rgb(0_0_0/0.6)]">
              <span key={unit.value} suppressHydrationWarning className="hw-flap hw-display text-3xl">
                {pad(unit.value)}
              </span>
              <span className="absolute inset-x-0 top-1/2 h-px bg-black/35" />
            </span>
          )}
          {face === "row" && (
            <span suppressHydrationWarning className="hw-display block text-3xl leading-tight">
              {pad(unit.value)}
            </span>
          )}
          <span className="text-xs text-(--hw-muted)">{unit.label}</span>
        </p>
      ))}
    </div>
  );
}

/* ---------------------------------- The couple's story ---------------------------------- */

function ChapterText({ chapter, className = "" }: { chapter: Chapter; className?: string }) {
  return (
    <div className={className}>
      <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
      <h3 className="hw-display mt-1 text-2xl leading-snug">{chapter.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
    </div>
  );
}

/** A line that draws itself down the page, with the chapters hanging on either side. */
export function StoryPath({ photo }: SceneLook) {
  const { loveStory } = useInvitation().data;
  return (
    <div className="hw-path relative mx-auto max-w-md px-6">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-full w-full text-(--hw-accent)"
      >
        <path
          d="M50 0C50 8 16 14 16 26S84 44 84 56 16 74 16 86 50 94 50 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeOpacity="0.45"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          className="hw-path-line"
        />
      </svg>
      <div className="relative space-y-20 py-14">
        {loveStory.map((chapter, index) => (
          <Reveal key={chapter.id} className={`w-[74%] ${index % 2 ? "" : "ml-auto"}`}>
            {chapter.imageUrl && (
              <img
                src={chapter.imageUrl}
                alt={chapter.title}
                loading="lazy"
                className={`mb-4 aspect-square w-full object-cover ${photo}`}
              />
            )}
            <ChapterText chapter={chapter} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/** Cards that stop at the top and let the next one slide over them. */
export function StoryStack({ panel, photo }: SceneLook) {
  const { loveStory } = useInvitation().data;
  return (
    <div className="space-y-6 px-5 pb-10">
      {loveStory.map((chapter, index) => (
        <article
          key={chapter.id}
          style={{ top: `calc(var(--hw-screen) * 0.1 + ${index * 14}px)` }}
          className="hw-stack-card sticky"
        >
          <div className={`hw-paper bg-(--hw-surface)! shadow-[0_-10px_40px_-18px_rgb(0_0_0/0.45)] ${panel}`}>
            {chapter.imageUrl && (
              <img
                src={chapter.imageUrl}
                alt={chapter.title}
                loading="lazy"
                className={`mb-5 aspect-[5/4] w-full object-cover ${photo}`}
              />
            )}
            <ChapterText chapter={chapter} />
          </div>
        </article>
      ))}
    </div>
  );
}

/** One photo fills the screen for each chapter, and its words pass over it like subtitles. */
export function StoryScenes() {
  const { loveStory } = useInvitation().data;
  return (
    <div>
      {loveStory.map((chapter) => {
        // Without a photo there is nothing to hold on screen, only words
        if (!chapter.imageUrl) {
          return (
            <article key={chapter.id} className="px-8 py-24 text-center">
              <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
              <h3 className="hw-display mt-2 text-4xl leading-tight text-balance">{chapter.title}</h3>
              <p className="mx-auto mt-4 max-w-[34ch] leading-relaxed text-(--hw-muted)">{chapter.story}</p>
            </article>
          );
        }
        return (
          <article key={chapter.id} className="hw-scene relative">
            <div className="hw-scene-view relative flex min-h-(--hw-screen) items-end overflow-hidden bg-(--hw-bg)">
              <img
                src={chapter.imageUrl}
                alt={chapter.title}
                loading="lazy"
                className="hw-scene-photo absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />
              <div className="hw-scene-text relative px-8 pb-28 text-white">
                <p className="text-sm text-white/80">{chapter.dateLabel}</p>
                <h3 className="hw-display mt-1 text-4xl leading-tight">{chapter.title}</h3>
                <p className="mt-3 max-w-[38ch] leading-relaxed text-white/90">{chapter.story}</p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* ---------------------------------- The ceremonies ---------------------------------- */

function EventDetails({ event, index, isCentered = false }: IndexedEvent & { isCentered?: boolean }) {
  return (
    <>
      <p className="text-sm">{event.timeLabel}</p>
      {event.lunarDateLabel && <p className="text-sm text-(--hw-muted)">Nhằm ngày {event.lunarDateLabel}</p>}
      <p className="mt-4 font-medium">{event.venueName}</p>
      <p className="max-w-[34ch] text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
      <EventActions event={event} index={index} className={`mt-3 flex flex-wrap gap-x-5 ${isCentered ? "justify-center" : ""}`} linkClassName="text-(--hw-accent)" />
    </>
  );
}

/** Two leaves of a door swing open as the card comes up. */
export function EventDoors({ event, index, panel }: IndexedEvent & { panel: string }) {
  const date = getVietnamDateParts(event.dateIso);
  return (
    <div className="hw-doors relative [perspective:1100px]">
      <div className={`flex flex-col items-center text-center ${panel}`}>
        <h3 className="hw-display text-3xl leading-snug text-balance">{event.title}</h3>
        {date && (
          <p className="hw-display my-4 text-6xl leading-none text-(--hw-accent)">
            {date.day}
            <span className="mx-2 text-3xl">tháng</span>
            {date.month}
          </p>
        )}
        <EventDetails event={event} index={index} isCentered />
      </div>
      {["left", "right"].map((side) => (
        <span
          key={side}
          aria-hidden="true"
          className={`hw-door hw-door-${side} absolute inset-y-0 w-1/2 border border-(--hw-accent)/50 bg-(--hw-primary) ${side === "left" ? "left-0 rounded-l-[inherit]" : "right-0 rounded-r-[inherit]"}`}
        >
          <span className="absolute inset-3 border border-(--hw-accent)/40" />
          <span className={`absolute top-1/2 h-9 w-2 -translate-y-1/2 rounded-full bg-(--hw-accent) ${side === "left" ? "right-2.5" : "left-2.5"}`} />
        </span>
      ))}
    </div>
  );
}

/** Admits one: a ticket with a stub to tear off. */
export function EventTicket({ event, index }: IndexedEvent) {
  const date = getVietnamDateParts(event.dateIso);
  return (
    <div className="hw-ticket relative flex bg-(--hw-surface) drop-shadow-[0_18px_22px_rgb(0_0_0/0.22)]">
      <div className="min-w-0 flex-1 p-6">
        <h3 className="hw-display text-2xl leading-snug">{event.title}</h3>
        <div className="mt-3">
          <EventDetails event={event} index={index} />
        </div>
      </div>
      {date && (
        <div className="flex w-22 shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-(--hw-text)/25 bg-(--hw-primary) text-(--hw-on-primary)">
          <span className="text-xs">{date.weekday}</span>
          <span className="hw-display text-5xl leading-tight">{date.day}</span>
          <span className="text-xs">Tháng {date.month}</span>
          <span className="mt-2 text-xs tabular-nums opacity-80">{date.time}</span>
        </div>
      )}
    </div>
  );
}

/** The day itself, as large as the page allows. */
export function EventPoster({ event, index }: IndexedEvent) {
  const date = getVietnamDateParts(event.dateIso);
  return (
    <div className="border-t border-(--hw-text)/30 pt-4">
      <div className="flex items-start justify-between gap-4">
        <h3 className="hw-display max-w-[9ch] text-2xl leading-snug">{event.title}</h3>
        {date && (
          <p className="hw-display text-right text-[clamp(5rem,30cqw,9rem)] leading-[0.8] text-(--hw-accent)">
            {date.day}
            <span className="mt-2 block text-lg leading-snug text-(--hw-text)">
              {date.weekday}, tháng {date.month}
            </span>
          </p>
        )}
      </div>
      <div className="mt-5">
        <EventDetails event={event} index={index} />
      </div>
    </div>
  );
}

/* ---------------------------------- The album ---------------------------------- */

/** Photos turned to the sides like records in a rack; the one in the middle faces the guest. */
export function GalleryCoverflow({ photo }: Pick<SceneLook, "photo">) {
  const { gallery } = useInvitation().data;
  return (
    <div className="hw-coverflow flex snap-x snap-mandatory items-center overflow-x-auto px-[20cqw] py-8 [perspective:900px] [scrollbar-width:none]">
      {gallery.map((image, index) => (
        <div key={image.id} className="hw-coverflow-item w-[60cqw] shrink-0 snap-center">
          <PhotoButton image={{ ...image, aspectRatio: "portrait" }} index={index} isLarge className={`w-full ${photo}`} />
          {image.caption && <p className="mt-4 text-center text-sm text-(--hw-muted)">{image.caption}</p>}
        </div>
      ))}
    </div>
  );
}

/** Two columns that pass each other while the page scrolls. */
export function GalleryColumns({ photo }: Pick<SceneLook, "photo">) {
  const { gallery } = useInvitation().data;
  const columns = [0, 1].map((side) => gallery.flatMap((image, index) => (index % 2 === side ? [{ image, index }] : [])));
  return (
    <div className="hw-columns grid grid-cols-2 items-start gap-3 overflow-clip px-4 py-10">
      {columns.map((column, side) => (
        <div key={side} className={`space-y-3 ${side ? "hw-column-up pt-16" : "hw-column-down"}`}>
          {column.map(({ image, index }) => (
            <PhotoButton
              key={image.id}
              image={image.aspectRatio === "landscape" ? { ...image, aspectRatio: "square" } : image}
              index={index}
              isLarge
              className={`w-full ${photo}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Scrolling down moves the album sideways. Without that, it is a strip to swipe. */
export function GalleryReel({ photo, title }: Pick<SceneLook, "photo"> & { title: React.ReactNode }) {
  const { gallery } = useInvitation().data;
  return (
    <div className="hw-reel" style={{ "--n": gallery.length } as React.CSSProperties}>
      <div className="hw-reel-view flex flex-col justify-center overflow-hidden py-10">
        {title}
        <div className="hw-reel-window mt-8 overflow-x-auto [scrollbar-width:none]">
          <div className="hw-reel-track flex w-max items-center gap-4 px-7">
            {gallery.map((image, index) => (
              <PhotoButton
                key={image.id}
                image={image}
                index={index}
                isLarge
                className={`h-[calc(var(--hw-screen)*0.56)] w-auto! shrink-0 ${photo}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const DECK_TURNS = [0, -5, 4, -3, 6, -6];

/** A pile of prints. Tapping the top one puts it under the others. */
export function GalleryDeck({ photo }: Pick<SceneLook, "photo">) {
  const { data, openPhoto } = useInvitation();
  const { gallery } = data;
  const [top, setTop] = React.useState(0);
  const isMoving = useMotionLevel() !== "none";
  return (
    <div className="px-7 pt-6 text-center">
      <div className="relative mx-auto aspect-[3/4] w-[74%]">
        {gallery.map((image, index) => {
          const depth = (index - top + gallery.length) % gallery.length;
          return (
            <button
              key={image.id}
              type="button"
              tabIndex={depth === 0 ? 0 : -1}
              aria-hidden={depth !== 0}
              aria-label={`Ảnh ${index + 1}${image.caption ? `: ${image.caption}` : ""}. Chạm để xem ảnh sau`}
              onClick={() => setTop((index + 1) % gallery.length)}
              style={{
                zIndex: gallery.length - depth,
                transform: `translateY(${Math.min(depth, 4) * 9}px) rotate(${depth === 0 ? 0 : DECK_TURNS[index % DECK_TURNS.length]}deg) scale(${1 - Math.min(depth, 4) * 0.035})`,
              }}
              className={`absolute inset-0 cursor-pointer overflow-hidden bg-(--hw-surface) shadow-[0_24px_40px_-22px_rgb(0_0_0/0.65)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--hw-accent) ${isMoving ? "transition-transform duration-600 ease-[cubic-bezier(0.22,1.3,0.36,1)]" : ""} ${photo}`}
            >
              <img src={image.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-14 text-sm text-(--hw-muted)">
        {gallery[top]?.caption}
      </p>
      <p className="mt-2 flex items-center justify-center gap-4 text-sm">
        <span className="tabular-nums">
          {top + 1}/{gallery.length}
        </span>
        <button type="button" onClick={() => openPhoto(top)} className="min-h-11 text-(--hw-accent) underline underline-offset-4">
          Xem ảnh lớn
        </button>
      </p>
    </div>
  );
}
