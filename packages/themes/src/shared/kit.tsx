"use client";

import * as React from "react";
import { QrCode } from "lucide-react";
import { getVietnamDateParts } from "./calendar";
import { DressCode } from "./DressCode";
import { FamilyColumns } from "./FamilyColumns";
import { useInvitation, type ThemeSections } from "./InvitationShell";
import { Reveal, type RevealEffect } from "./motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "./parts";
import {
  CountdownFaces,
  EventDoors,
  EventPoster,
  EventTicket,
  GalleryColumns,
  GalleryCoverflow,
  GalleryDeck,
  GalleryReel,
  StoryPath,
  StoryScenes,
  StoryStack,
  type CountdownFace,
} from "./scenes";
import type { InvitationCopy } from "./tones";
import { useGuestbook } from "./use-guestbook";
import { WeddingCalendar } from "./WeddingCalendar";

/*
 * The body of an invitation, for themes whose character lies in their first screen, art and type. A theme
 * gives its own hero, words, layouts and decorations; everything below is only structure.
 */

export interface KitDesign {
  /** Classes of section titles. */
  heading: string;
  copy: InvitationCopy;
  /** Classes around each ceremony. */
  panel: string;
  /** Classes that shape a photo: corners, borders. */
  photo: string;
  button: string;
  /** How the parts arrive while scrolling. */
  reveal?: RevealEffect;
  countdown?: CountdownFace;
  story: "offset" | "overlap" | "centered" | "timeline" | "spread" | "path" | "stack" | "scenes";
  events?: "cards" | "doors" | "tickets" | "poster";
  gallery: "mosaic" | "prints" | "strip" | "tiles" | "pages" | "coverflow" | "columns" | "reel" | "deck";
  /** Shows the cover photo above the invitation text, for themes whose first screen has none. */
  letterPhoto?: string;
  /** Drawn behind the content of a section, which is `relative overflow-hidden`. */
  art?: {
    letter?: React.ReactNode;
    events?: React.ReactNode;
    rsvp?: React.ReactNode;
    gift?: React.ReactNode;
  };
  /** The band that asks guests to answer. */
  rsvpClassName: string;
}

const TILE_SPANS = ["col-span-4 row-span-3", "col-span-2 row-span-2", "col-span-2 row-span-2", "col-span-3 row-span-2", "col-span-3 row-span-2"];
const PRINT_TURNS = ["-rotate-3", "rotate-2 mt-10", "rotate-3", "-rotate-2 mt-6"];

/** "Chủ Nhật | 14 | Tháng 3, 2027", as printed on Vietnamese wedding cards. */
export function DateLine({ className = "" }: { className?: string }) {
  const { heroData } = useInvitation().data;
  const date = getVietnamDateParts(heroData.weddingDateIso);
  if (!date) return <p className={className}>{heroData.weddingDateLabel}</p>;
  return (
    <p className={`flex items-center justify-center gap-4 text-sm whitespace-nowrap ${className}`}>
      <span className="flex-1 border-y border-current/35 py-1.5 text-right">{date.weekday}</span>
      <span className="hw-display text-[2.6rem] leading-none">{date.day}</span>
      <span className="flex-1 border-y border-current/35 py-1.5 text-left">
        Tháng {date.month}, {date.year}
      </span>
    </p>
  );
}

/** A hairline that keeps flowing down: there is more below. */
export function ScrollCue({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`hw-cue mx-auto block h-10 w-px bg-current ${className}`} />
  );
}

export function CoverPhoto({ className = "" }: { className?: string }) {
  const { coverImageUrl, groomName, brideName } = useInvitation().data.heroData;
  if (!coverImageUrl) return null;
  return (
    <img
      src={coverImageUrl}
      alt={`${groomName} và ${brideName}`}
      fetchPriority="high"
      className={`object-cover ${className}`}
    />
  );
}

function Letter({ design }: { design: KitDesign }) {
  const { data } = useInvitation();
  const { groomName, brideName } = data.heroData;
  return (
    <section className="relative overflow-hidden px-7 py-24">
      {design.art?.letter}
      <div className="relative">
        <Reveal className="text-center">
          {design.letterPhoto && <CoverPhoto className={`mx-auto mb-12 ${design.letterPhoto}`} />}
          <FamilyColumns className="mb-12" labelClassName="hw-display text-lg text-(--hw-accent)" />
          <p className="mx-auto max-w-[30ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
            {design.copy.letter}
          </p>
          <p className={`mt-6 ${design.heading}`}>
            <span className="block">{groomName}</span>
            <span className="block text-[0.6em] text-(--hw-accent)">&amp;</span>
            <span className="block">{brideName}</span>
          </p>
        </Reveal>
        <Reveal className="mx-auto mt-16 max-w-sm">
          <WeddingCalendar titleClassName="hw-display text-center text-2xl" />
          <CountdownFaces face={design.countdown ?? "row"} className="mt-8" />
        </Reveal>
      </div>
    </section>
  );
}

function Story({ design }: { design: KitDesign }) {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  if (design.story === "path" || design.story === "stack" || design.story === "scenes") {
    const Scene = { path: StoryPath, stack: StoryStack, scenes: StoryScenes }[design.story];
    return (
      // Clipped, not hidden: a box that hides its overflow would end the scroll effects inside it
      <section className="relative overflow-x-clip py-20">
        <h2 className={`mb-12 px-7 text-center ${design.heading}`}>{design.copy.story}</h2>
        <Scene panel={design.panel} photo={design.photo} />
      </section>
    );
  }
  return (
    <section className="relative overflow-hidden py-20">
      <h2 className={`px-7 text-center ${design.heading}`}>{design.copy.story}</h2>
      <div className="mt-12 space-y-16">
        {data.loveStory.map((chapter, index) => {
          const isRight = index % 2 === 1;
          const text = (
            <>
              <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
              <h3 className="hw-display mt-1 text-2xl leading-snug">{chapter.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
            </>
          );
          const image = chapter.imageUrl && (
            <img src={chapter.imageUrl} alt={chapter.title} loading="lazy" className="h-full w-full object-cover" />
          );
          return (
            <Reveal key={chapter.id}>
              {design.story === "offset" && (
                <article className={isRight ? "text-right" : ""}>
                  {image && (
                    <div className={`aspect-[4/5] w-[78%] overflow-hidden ${design.photo} ${isRight ? "mr-7 ml-auto" : "ml-7"}`}>
                      {image}
                    </div>
                  )}
                  <div className={`mt-5 w-[86%] px-7 ${isRight ? "ml-auto" : ""}`}>{text}</div>
                </article>
              )}
              {design.story === "overlap" && (
                <article className="px-5">
                  {image && <div className={`aspect-[5/4] overflow-hidden ${design.photo}`}>{image}</div>}
                  <div className={`relative ${image ? "-mt-12" : ""} ${isRight ? "ml-8" : "mr-8"} ${design.panel}`}>
                    {text}
                  </div>
                </article>
              )}
              {design.story === "timeline" && (
                <article className="mx-5 grid grid-cols-[auto_1fr] items-start gap-5">
                  {image ? (
                    <div className={`h-28 w-28 overflow-hidden ${design.photo}`}>{image}</div>
                  ) : (
                    <span className="mt-2 ml-2 h-2.5 w-2.5 rounded-full bg-(--hw-accent)" />
                  )}
                  <div className="pt-1">{text}</div>
                </article>
              )}
              {design.story === "spread" && (
                <article className={isRight ? "pl-[16%]" : "pr-[16%]"}>
                  {image && <div className={`aspect-[4/5] overflow-hidden ${design.photo}`}>{image}</div>}
                  <div className="mt-5 grid grid-cols-[1fr_1.7fr] gap-4 px-6">
                    <p className="hw-display border-t border-current/40 pt-2 text-lg leading-snug text-(--hw-accent)">
                      {chapter.dateLabel}
                    </p>
                    <div className="border-t border-current/40 pt-2">
                      <h3 className="hw-display text-2xl leading-snug">{chapter.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
                    </div>
                  </div>
                </article>
              )}
              {design.story === "centered" && (
                <article className="px-9 text-center">
                  {image && (
                    <div className={`mx-auto mb-6 aspect-[3/4] w-[68%] overflow-hidden ${design.photo}`}>{image}</div>
                  )}
                  {text}
                </article>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Events({ design }: { design: KitDesign }) {
  const { events, filter } = useCeremonies();
  const look = design.events ?? "cards";
  return (
    <section className="relative overflow-clip px-5 py-20">
      {design.art?.events}
      <div className="relative">
        <h2 className={`px-2 text-center ${design.heading}`}>{design.copy.events}</h2>
        <SideFilter
          filter={filter}
          className="mt-5 flex justify-center gap-6"
          tabClassName="border-b"
          activeClassName="border-(--hw-accent)"
          idleClassName="border-transparent text-(--hw-muted)"
        />
        <div className="mt-8 space-y-6">
          {events.map(({ event, index }) => {
            const date = getVietnamDateParts(event.dateIso);
            // The doors move by themselves: arriving folded or faded would hide them
            if (look === "doors") return <EventDoors key={index} event={event} index={index} panel={design.panel} />;
            if (look !== "cards") {
              return (
                <Reveal key={index}>
                  {look === "tickets" ? (
                    <EventTicket event={event} index={index} />
                  ) : (
                    <EventPoster event={event} index={index} />
                  )}
                </Reveal>
              );
            }
            return (
              <Reveal key={index} className={`text-center ${design.panel}`}>
                <h3 className="hw-display text-3xl leading-snug text-balance">{event.title}</h3>
                {date && (
                  <p className="mx-auto mt-5 flex max-w-xs items-center justify-center gap-4 text-sm">
                    <span className="flex-1 border-y border-(--hw-accent)/60 py-1.5 text-right">{date.weekday}</span>
                    <span className="hw-display text-5xl leading-none text-(--hw-accent)">{date.day}</span>
                    <span className="flex-1 border-y border-(--hw-accent)/60 py-1.5 text-left">
                      Tháng {date.month}
                    </span>
                  </p>
                )}
                <p className="mt-5 text-sm">{event.timeLabel}</p>
                {event.lunarDateLabel && (
                  <p className="text-sm text-(--hw-muted)">Nhằm ngày {event.lunarDateLabel}</p>
                )}
                <p className="mt-4 font-medium">{event.venueName}</p>
                <p className="mx-auto max-w-[34ch] text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
                <EventActions
                  event={event}
                  index={index}
                  className="mt-3 flex flex-wrap justify-center gap-x-5"
                  linkClassName="text-(--hw-accent)"
                />
              </Reveal>
            );
          })}
        </div>
        <DressCode className="mt-16" titleClassName="hw-display text-2xl" />
      </div>
    </section>
  );
}

function Gallery({ design }: { design: KitDesign }) {
  const { gallery } = useInvitation().data;
  if (gallery.length === 0) return null;
  if (design.gallery === "reel") {
    return (
      <section className="relative">
        <GalleryReel
          photo={design.photo}
          title={<h2 className={`px-7 text-center ${design.heading}`}>{design.copy.gallery}</h2>}
        />
      </section>
    );
  }
  return (
    <section className="relative overflow-clip py-20">
      <h2 className={`px-7 text-center ${design.heading}`}>{design.copy.gallery}</h2>
      {design.gallery === "coverflow" && <GalleryCoverflow photo={design.photo} />}
      {design.gallery === "columns" && <GalleryColumns photo={design.photo} />}
      {design.gallery === "deck" && <GalleryDeck photo={design.photo} />}
      {design.gallery === "mosaic" && (
        <div className="mt-10 grid grid-cols-2 gap-2 px-3">
          {gallery.map((image, index) => {
            const isWide = image.aspectRatio === "landscape" || index % 3 === 0;
            return (
              <Reveal key={image.id} className={isWide ? "col-span-2" : ""}>
                <PhotoButton
                  image={isWide ? image : { ...image, aspectRatio: "portrait" }}
                  index={index}
                  isLarge={isWide}
                  className={`w-full ${design.photo}`}
                />
              </Reveal>
            );
          })}
        </div>
      )}
      {design.gallery === "prints" && (
        <div className="mt-10 grid grid-cols-2 items-start gap-x-4 gap-y-6 px-6">
          {gallery.map((image, index) => (
            <Reveal key={image.id}>
              <figure
                className={`bg-white p-2 pb-1 text-neutral-700 shadow-[0_10px_24px_-8px_rgb(0_0_0/0.35)] ${PRINT_TURNS[index % PRINT_TURNS.length]}`}
              >
                <PhotoButton image={image} index={index} className="w-full" />
                <figcaption className="hw-hand flex min-h-9 items-center justify-center px-1 text-center text-xl leading-tight">
                  {image.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      )}
      {design.gallery === "tiles" && (
        <div className="mt-8 grid auto-rows-[15cqw] grid-cols-6 gap-2.5 px-4">
          {gallery.map((image, index) => (
            <PhotoButton
              key={image.id}
              image={image}
              index={index}
              isLarge
              className={`aspect-auto! ${gallery.length === 1 ? "col-span-6 row-span-5" : TILE_SPANS[index % TILE_SPANS.length]} ${design.photo}`}
            />
          ))}
        </div>
      )}
      {design.gallery === "pages" && (
        <div className="mt-10 space-y-10">
          {gallery.map((image, index) => (
            <Reveal key={image.id}>
              <figure className={["", "px-10", "pr-[24%]", "pl-[24%]"][index % 4]}>
                <PhotoButton image={image} index={index} isLarge className={`w-full ${design.photo}`} />
                <figcaption
                  className={`mt-2 flex items-baseline gap-3 text-sm text-(--hw-muted) ${index % 4 === 0 || index % 4 === 2 ? "px-6" : ""}`}
                >
                  <span className="hw-display text-xl text-(--hw-accent)">{index + 1}</span>
                  {image.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      )}
      {design.gallery === "strip" && (
        <div className="mt-10 flex snap-x snap-mandatory scroll-px-7 items-center gap-3 overflow-x-auto px-7 pb-4 [scrollbar-width:none]">
          {gallery.map((image, index) => (
            <PhotoButton
              key={image.id}
              image={image}
              index={index}
              isLarge
              className={`shrink-0 snap-center ${design.photo} ${image.aspectRatio === "landscape" ? "w-[86cqw]" : "w-[70cqw]"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function Rsvp({ design }: { design: KitDesign }) {
  const { openRsvp } = useInvitation();
  return (
    <section className={`relative overflow-hidden px-7 py-28 text-center ${design.rsvpClassName}`}>
      {design.art?.rsvp}
      <div className="relative">
        <h2 className={design.heading}>{design.copy.rsvp}</h2>
        <p className="mx-auto mt-4 max-w-[32ch] text-sm leading-relaxed text-balance opacity-80">
          {design.copy.rsvpNote}
        </p>
        <button type="button" onClick={openRsvp} className={`mt-8 min-h-12 px-9 text-sm font-medium ${design.button}`}>
          Xác nhận tham dự
        </button>
      </div>
    </section>
  );
}

function GuestbookSection({ design }: { design: KitDesign }) {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-7 py-20">
      <h2 className={`text-center ${design.heading}`}>{design.copy.guestbook}</h2>
      <GuestbookForm
        book={book}
        className="mt-8 space-y-3 text-center"
        fieldClassName="border-b border-(--hw-text)/20 py-3"
        buttonClassName="mt-2 rounded-full border border-(--hw-accent) px-8"
      />
      <div className="mt-12 space-y-8 text-center">
        {book.wishes.map((wish) => (
          <blockquote key={wish.id}>
            <p className="text-[0.95rem] leading-relaxed text-balance">{wish.message}</p>
            <footer className="hw-display mt-2 text-lg text-(--hw-accent)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function Gift({ design }: { design: KitDesign }) {
  const { openGift } = useInvitation();
  return (
    <section className="relative overflow-hidden px-7 pt-10 pb-28 text-center">
      {design.art?.gift}
      <div className="relative">
        <h2 className={design.heading}>{design.copy.gift}</h2>
        <button
          type="button"
          onClick={openGift}
          className={`mt-7 inline-flex min-h-12 items-center gap-2 px-8 text-sm font-medium ${design.button}`}
        >
          <QrCode className="h-4 w-4" /> Mở mã QR mừng cưới
        </button>
      </div>
    </section>
  );
}

export function createKitSections(Hero: React.ComponentType, design: KitDesign): ThemeSections {
  return {
    hero: Hero,
    countdown: () => <Letter design={design} />,
    loveStory: () => <Story design={design} />,
    eventInfo: () => <Events design={design} />,
    gallery: () => <Gallery design={design} />,
    rsvp: () => <Rsvp design={design} />,
    guestbook: () => <GuestbookSection design={design} />,
    weddingGift: () => <Gift design={design} />,
  };
}
