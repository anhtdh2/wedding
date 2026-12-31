"use client";

import * as React from "react";
import { VINTAGE_FILM_PRESETS } from "../../presets/vintage-film";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { createFamily, useVariant } from "../../shared/family";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { CoverPhoto } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { Seal } from "../../shared/Seal";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";
import type { FilmVariant } from "../../variant";

/** Thước Phim 35mm: sun-warm prints fresh from the lab on cream paper, dated by the camera, captioned by hand. */

const HEADING =
  "hw-display text-center text-[clamp(2rem,9.2cqw,3rem)] leading-[1.25] italic text-balance";
const TILTS = ["-rotate-2", "rotate-3", "rotate-1", "-rotate-3"];

function Polaroid({
  children,
  caption,
  className = "",
}: {
  children: React.ReactNode;
  caption?: React.ReactNode;
  className?: string;
}) {
  return (
    <figure
      className={`bg-[#FFFDF8] p-2.5 pb-3 text-neutral-800 shadow-[0_16px_30px_-14px_rgb(60_30_10/0.45)] ${className}`}
    >
      {children}
      <figcaption className="hw-hand flex min-h-11 items-center justify-center pt-1 text-center text-xl leading-tight">
        {caption}
      </figcaption>
    </figure>
  );
}

/** How each lab develops its prints: sun-warm, forest-cool, or in black and white. */
const PRINTS: Record<FilmVariant["print"], { cover: string; photo: string; blank: string }> = {
  warm: {
    cover: "contrast-[1.06] saturate-[0.9] sepia-[0.22]",
    photo: "sepia-[0.18]",
    blank: "from-[#E8B777] to-[#A5552C]",
  },
  cool: {
    cover: "contrast-[1.04] saturate-[0.78] sepia-[0.14] hue-rotate-[14deg]",
    photo: "saturate-[0.82] sepia-[0.1] hue-rotate-[10deg]",
    blank: "from-[#B9C7A5] to-[#4F6B55]",
  },
  mono: { cover: "contrast-[1.12] grayscale", photo: "contrast-[1.08] grayscale", blank: "from-[#C9C3B8] to-[#4A4641]" },
};

function usePrint() {
  return PRINTS[useVariant<FilmVariant>().print];
}

/** "11 04 '27", as cameras of the nineties printed it. */
function toStamp(iso: string): string {
  const date = getVietnamDateParts(iso);
  return date ? `${date.day} ${date.month} '${date.year.slice(-2)}` : "";
}

function Hero() {
  const print = usePrint();
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateIso, tagline, astrologyBadge } = data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden px-5 pt-6 pb-8 text-center">
      <Reveal
        isFirstScreen
        className="relative h-[calc(var(--hw-screen)*0.62)] bg-[#FFFDF8] p-3 shadow-[0_26px_44px_-22px_rgb(60_30_10/0.55)]"
      >
        <div className="relative h-full overflow-hidden">
          {coverImageUrl ? (
            <CoverPhoto className={`hw-breathe h-full w-full object-[50%_30%] ${print.cover}`} />
          ) : (
            <div className={`h-full bg-linear-to-br ${print.blank}`} />
          )}
          <div className="hw-light-leak pointer-events-none absolute inset-0" />
          <p className="hw-date-stamp absolute right-4 bottom-3 text-lg">{toStamp(weddingDateIso)}</p>
        </div>
      </Reveal>

      <Reveal isFirstScreen delay={0.25} className="relative">
        <h1 className="hw-display text-[calc(clamp(2.3rem,11cqw,3.8rem)*var(--hw-fit))] leading-[1.16] italic">
          <span className="block">{groomName}</span>
          <span className="-my-[0.18em] block text-[0.5em] text-(--hw-accent)">&amp;</span>
          <span className="block">{brideName}</span>
        </h1>
        <p className="mx-auto mt-3 max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
          {guest ? `Mời ${guest.name}` : tagline}
        </p>
        {astrologyBadge && <p className="mt-1 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </Reveal>
    </section>
  );
}

/** The counting frame shown before an old film starts. */
function Countdown() {
  const { data } = useInvitation();
  const [days, ...clock] = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="px-6 py-14">
      <div className="relative mx-auto flex aspect-[4/3] max-w-md items-center justify-center overflow-hidden rounded-sm bg-(--hw-surface) shadow-xl">
        <span
          aria-hidden="true"
          className="hw-spin absolute aspect-square w-[160%] [animation-duration:6s]! [background:conic-gradient(color-mix(in_srgb,var(--hw-text)_22%,transparent),transparent_85%)]"
        />
        <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-(--hw-text)/50" />
        <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-(--hw-text)/50" />
        <span aria-hidden="true" className="absolute h-[86%] aspect-square rounded-full border-2 border-(--hw-text)/60" />
        <div className="relative flex h-[72%] aspect-square flex-col items-center justify-center rounded-full border-2 border-(--hw-text)/60 bg-(--hw-surface)">
          {/* The server and the browser render at different seconds */}
          <span suppressHydrationWarning className="hw-display text-6xl leading-none font-bold">
            {days?.value}
          </span>
          <span className="mt-1 text-sm">ngày nữa</span>
        </div>
      </div>
      <p suppressHydrationWarning className="hw-hand mt-5 text-center text-xl">
        {clock.map((unit) => `${unit.value} ${unit.label.toLowerCase()}`).join(" ")} là bấm máy
      </p>

      <div className="relative mx-auto mt-12 max-w-sm -rotate-1 bg-(--hw-surface) px-5 pt-8 pb-5 shadow-xl">
        <WeddingCalendar
          marker="ring"
          markerClassName="text-(--hw-accent)"
          titleClassName="hw-hand text-center text-3xl"
        />
      </div>
    </section>
  );
}

function LoveStory() {
  const print = usePrint();
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="px-7 py-14">
      <h2 className={HEADING}>Những thước phim đầu tiên</h2>
      <div className="mt-10 space-y-14">
        {data.loveStory.map((chapter, index) => (
          <Reveal key={chapter.id}>
            <article className="mx-auto max-w-sm">
              {chapter.imageUrl && (
                <div className="relative">
                  <Polaroid caption={chapter.dateLabel} className={TILTS[index % TILTS.length]}>
                    <img
                      src={chapter.imageUrl}
                      alt={chapter.title}
                      loading="lazy"
                      className={`aspect-square w-full object-cover ${print.photo}`}
                    />
                  </Polaroid>
                </div>
              )}
              <div className={`text-center ${chapter.imageUrl ? "mt-8" : ""}`}>
                {!chapter.imageUrl && (
                  <p className="text-sm font-medium text-(--hw-accent)">{chapter.dateLabel}</p>
                )}
                <h3 className="hw-hand text-3xl leading-tight">{chapter.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-(--hw-muted)">{chapter.story}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function EventInfo() {
  const { events, filter } = useCeremonies();
  return (
    <section className="px-6 py-14">
      <h2 className={HEADING}>Ngày bấm máy</h2>
      <SideFilter
        filter={filter}
        className="mt-5 flex justify-center gap-2"
        tabClassName="border-b px-2"
        activeClassName="border-(--hw-accent)"
        idleClassName="border-transparent text-(--hw-muted)"
      />
      <div className="mt-8 space-y-10">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className="mx-auto max-w-md">
              <div className="bg-(--hw-surface) px-6 py-8 text-center shadow-[0_16px_30px_-16px_rgb(60_30_10/0.45)]">
                <p className="hw-display text-6xl leading-none text-(--hw-accent) italic">{date?.day}</p>
                <p className="mt-2 text-sm text-(--hw-muted)">
                  {date?.weekday}, tháng {date?.month}
                </p>
                <h3 className="hw-display mt-4 text-3xl leading-snug italic">{event.title}</h3>
                <p className="mt-2 text-sm">{event.timeLabel}</p>
                {event.lunarDateLabel && (
                  <p className="text-sm text-(--hw-muted)">Âm lịch: {event.lunarDateLabel}</p>
                )}
                <p className="mt-3 text-sm font-semibold">{event.venueName}</p>
                <p className="text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
                <EventActions
                  event={event}
                  index={index}
                  className="mt-4 flex flex-wrap justify-center gap-x-5"
                  linkClassName="text-(--hw-accent)"
                />
              </div>
            </Reveal>
          );
        })}
      </div>
      <DressCode className="mt-14" titleClassName="hw-hand text-3xl leading-tight" />
    </section>
  );
}

function Gallery() {
  const print = usePrint();
  const { data } = useInvitation();
  if (data.gallery.length === 0) return null;
  return (
    <section className="overflow-hidden px-5 py-14">
      <h2 className={HEADING}>Ảnh mới rửa</h2>
      <div className="mt-10 columns-2 gap-4">
        {data.gallery.map((image, index) => (
          <Reveal key={image.id} className="mb-6 break-inside-avoid">
            <Polaroid caption={image.caption} className={TILTS[index % TILTS.length]}>
              <PhotoButton image={image} index={index} className={`w-full ${print.photo}`} />
            </Polaroid>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Rsvp() {
  const { openRsvp } = useInvitation();
  return (
    <section className="px-7 py-24 text-center">
      <h2 className={HEADING}>Khung hình này còn thiếu bạn</h2>
      <p className="mx-auto mt-3 max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-(--hw-muted)">
        Báo tụi mình biết bạn có tới không nhé, để còn chừa chỗ trong ảnh chung.
      </p>
      <button
        type="button"
        onClick={openRsvp}
        className="mt-7 min-h-12 rounded-full bg-(--hw-accent) px-9 text-sm font-medium text-(--hw-surface)"
      >
        Xác nhận tham dự
      </button>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-6 py-14">
      <h2 className={HEADING}>Viết sau tấm ảnh</h2>
      <div className="mt-8 rotate-1 bg-(--hw-surface) p-5 shadow-xl">
        <GuestbookForm
          book={book}
          className="space-y-3"
          fieldClassName="border-b-2 border-dotted border-(--hw-text)/40 py-2.5"
          buttonClassName="rounded-sm bg-(--hw-primary) px-7 text-(--hw-on-primary)"
        />
      </div>
      <div className="mt-8 space-y-5">
        {book.wishes.map((wish, index) => (
          <blockquote
            key={wish.id}
            className={`bg-(--hw-surface) px-5 py-4 shadow-lg ${index % 2 === 0 ? "-rotate-1" : "rotate-1"}`}
          >
            <p className="hw-hand text-xl leading-snug">{wish.message}</p>
            <footer className="mt-2 text-sm text-(--hw-muted)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const print = usePrint();
  const { openGift } = useInvitation();
  return (
    <section className="px-7 pt-6 pb-24 text-center">
      <button type="button" onClick={openGift} className="mx-auto block w-64 -rotate-2">
        <Polaroid caption="Chạm để xem mã QR">
          <span className={`relative flex aspect-square items-center justify-center overflow-hidden bg-linear-to-br ${print.blank}`}>
            <span className="hw-light-leak absolute inset-0" />
            <span className="hw-display relative text-4xl text-white italic">Mừng cưới</span>
          </span>
        </Polaroid>
      </button>
    </section>
  );
}

const SECTIONS: ThemeSections = {
  hero: Hero,
  countdown: Countdown,
  loveStory: LoveStory,
  eventInfo: EventInfo,
  gallery: Gallery,
  rsvp: Rsvp,
  guestbook: GuestbookSection,
  weddingGift: WeddingGift,
};

const SEAL = {
  art: <Seal motif="wreath" waxClassName="bg-(--hw-accent)" />,
  doorArt: <div className="hw-paper absolute inset-0" />,
};

function VintageFilmTheme(props: WeddingThemeProps) {
  return (
    <InvitationShell
      {...props} reveal="zoom"
      sections={SECTIONS}
      seal={SEAL}
      backdrop={<div className="hw-paper pointer-events-none absolute inset-0" />}
    />
  );
}

export default createFamily(VINTAGE_FILM_PRESETS, () => VintageFilmTheme);
