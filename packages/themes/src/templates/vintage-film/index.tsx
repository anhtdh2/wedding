"use client";

import * as React from "react";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { Reveal } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";

/** Thước Phim 35mm: a roll of film and a box of Polaroids on kraft paper, captioned by hand. */

const HEADING = "hw-hand text-center text-[clamp(2.1rem,9.6cqw,3rem)] leading-[1.2] text-balance";
const TILTS = ["-rotate-2", "rotate-3", "rotate-1", "-rotate-3"];

/** A length of film: sprocket holes down both edges, frame numbers printed between them. */
function FilmStrip({
  children,
  firstFrame,
  className = "",
}: {
  children: React.ReactNode;
  firstFrame: number;
  className?: string;
}) {
  return (
    <div
      className={`relative bg-(--hw-primary) px-9 text-(--hw-on-primary) shadow-2xl ${className}`}
    >
      <span aria-hidden="true" className="hw-sprockets absolute inset-y-0 left-2.5 w-3 rounded-xs" />
      <span aria-hidden="true" className="hw-sprockets absolute inset-y-0 right-2.5 w-3 rounded-xs" />
      <div className="space-y-2.5 py-2.5">
        {React.Children.toArray(children).map((frame, index) => (
          <div key={index} className="relative">
            {frame}
            <span
              aria-hidden="true"
              className="absolute bottom-3 left-full ml-[-1px] w-2.5 text-[8px] leading-none opacity-60 [writing-mode:vertical-rl]"
            >
              {firstFrame + index}A ▸ HW 400
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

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
    <figure className={`bg-white p-2.5 pb-3 text-stone-800 shadow-xl ${className}`}>
      {children}
      <figcaption className="hw-hand flex min-h-11 items-center justify-center pt-1 text-center text-lg leading-tight">
        {caption}
      </figcaption>
    </figure>
  );
}

function Tape({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute z-10 h-6 w-20 bg-(--hw-accent)/35 shadow-sm ${className}`}
    />
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;

  return (
    <section className="relative min-h-(--hw-screen) overflow-hidden pb-14">
      <FilmStrip firstFrame={1} className="mx-auto min-h-(--hw-screen) w-[86%] max-w-[420px]">
        <div className="flex flex-col items-center justify-center rounded-sm bg-black/25 px-3 py-8 text-center">
          <p className="text-sm opacity-80">Một cuộn phim của</p>
          <h1 className="hw-hand mt-1 text-[clamp(2.4rem,11.5cqw,3.75rem)] leading-[1.12]">
            <span className="block">{groomName}</span>
            <span className="block text-[0.6em] opacity-80">và</span>
            <span className="block">{brideName}</span>
          </h1>
        </div>
        {coverImageUrl ? (
          <div className="aspect-[4/5] overflow-hidden rounded-sm">
            <img
              src={coverImageUrl}
              alt={`${groomName} và ${brideName}`}
              fetchPriority="high"
              className="h-full w-full object-cover contrast-105 saturate-[0.85] sepia-[0.22]"
            />
          </div>
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center rounded-sm bg-(--hw-accent)">
            <span className="hw-hand text-6xl text-(--hw-bg)">♥</span>
          </div>
        )}
        <div className="rounded-sm bg-black/25 px-3 py-7 text-center">
          <p className="hw-hand text-3xl leading-none">{weddingDateLabel}</p>
          {guest && <p className="mt-4 text-base font-medium">Mời {guest.name}</p>}
          <p className="mx-auto mt-1 max-w-[28ch] text-sm leading-relaxed opacity-85">{tagline}</p>
          {astrologyBadge && <p className="mt-2 text-xs opacity-75">{astrologyBadge}</p>}
        </div>
      </FilmStrip>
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
        <Tape className="-top-3 left-1/2 -ml-10 rotate-2" />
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
                  <Tape className="-top-3 left-1/2 -ml-10 -rotate-3" />
                  <Polaroid caption={chapter.dateLabel} className={TILTS[index % TILTS.length]}>
                    <img
                      src={chapter.imageUrl}
                      alt={chapter.title}
                      loading="lazy"
                      className="aspect-square w-full object-cover sepia-[0.18]"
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

/** Each ceremony is a scene, announced on a clapperboard. */
function EventInfo() {
  const { events, filter } = useCeremonies();
  return (
    <section className="px-6 py-14">
      <h2 className={HEADING}>Lịch quay</h2>
      <SideFilter
        filter={filter}
        className="mt-5 flex justify-center gap-2"
        tabClassName="rounded-sm border-2 px-3"
        activeClassName="border-(--hw-primary) bg-(--hw-primary) text-(--hw-on-primary)"
        idleClassName="border-(--hw-text)/30 text-(--hw-muted)"
      />
      <div className="mt-8 space-y-10">
        {events.map(({ event, index }, position) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className="mx-auto max-w-md">
              <div
                aria-hidden="true"
                className="h-9 origin-bottom-left -rotate-3 rounded-t-md bg-(--hw-primary) [background-image:repeating-linear-gradient(115deg,var(--hw-on-primary)_0_26px,transparent_26px_52px)]"
              />
              <div className="rounded-b-md bg-(--hw-primary) px-6 pt-6 pb-6 text-(--hw-on-primary) shadow-xl">
                <div className="grid grid-cols-3 divide-x divide-current/30 border-b border-current/30 pb-4 text-center">
                  {[
                    { label: "Cảnh", value: position + 1 },
                    { label: "Ngày", value: date ? `${date.day}/${date.month}` : "" },
                    { label: "Giờ", value: date?.time },
                  ].map((cell) => (
                    <p key={cell.label}>
                      <span className="block text-xs opacity-75">{cell.label}</span>
                      <span className="hw-hand block text-3xl leading-tight">{cell.value}</span>
                    </p>
                  ))}
                </div>
                <h3 className="hw-hand mt-4 text-3xl leading-tight">{event.title}</h3>
                <p className="mt-2 text-sm">{event.timeLabel}</p>
                {event.lunarDateLabel && (
                  <p className="text-sm opacity-75">Âm lịch: {event.lunarDateLabel}</p>
                )}
                <p className="mt-3 text-sm font-semibold">{event.venueName}</p>
                <p className="text-sm leading-relaxed opacity-85">{event.address}</p>
                <EventActions
                  event={event}
                  index={index}
                  className="mt-4 flex flex-wrap gap-2"
                  linkClassName="rounded-sm border border-current/50 px-3"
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
  const { data } = useInvitation();
  if (data.gallery.length === 0) return null;
  return (
    <section className="overflow-hidden px-5 py-14">
      <h2 className={HEADING}>Ảnh mới rửa</h2>
      <div className="mt-10 columns-2 gap-4">
        {data.gallery.map((image, index) => (
          <Reveal key={image.id} className="mb-6 break-inside-avoid">
            <Polaroid caption={image.caption} className={TILTS[index % TILTS.length]}>
              <PhotoButton image={image} index={index} className="w-full sepia-[0.18]" />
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
    <section className="py-14">
      <FilmStrip firstFrame={24} className="mx-auto w-[86%] max-w-[420px]">
        <div className="rounded-sm bg-black/25 px-5 py-12 text-center">
          <h2 className="hw-hand text-4xl leading-tight text-balance">Cảnh cuối còn thiếu bạn</h2>
          <p className="mx-auto mt-3 max-w-[28ch] text-sm leading-relaxed opacity-85">
            Báo tụi mình biết bạn có tới không nhé, để còn chừa chỗ trong khung hình.
          </p>
          <button
            type="button"
            onClick={openRsvp}
            className="mt-6 min-h-12 rounded-sm bg-(--hw-accent) px-7 text-sm font-semibold text-(--hw-bg)"
          >
            Xác nhận tham dự
          </button>
        </div>
      </FilmStrip>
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

/** A film canister. */
function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="px-6 pt-6 pb-20 text-center">
      <button type="button" onClick={openGift} className="relative mx-auto block w-44">
        <span className="mx-auto block h-4 w-12 rounded-t-sm bg-(--hw-primary)" />
        <span className="block h-4 rounded-t-md bg-(--hw-primary)" />
        <span className="block bg-(--hw-accent) px-3 py-9 text-(--hw-bg)">
          <span className="hw-hand block text-3xl leading-tight">Mừng cưới</span>
          <span className="block text-sm">Chạm để xem mã QR</span>
        </span>
        <span className="block h-4 rounded-b-md bg-(--hw-primary)" />
        <span className="absolute top-14 left-full h-24 w-14 bg-(--hw-primary)">
          <span className="absolute inset-x-1.5 top-2 h-2 border-x-6 border-(--hw-bg) opacity-80" />
          <span className="absolute inset-x-1.5 bottom-2 h-2 border-x-6 border-(--hw-bg) opacity-80" />
        </span>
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

const REEL_HOLES = Array.from({ length: 5 }, (_, i) => {
  const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
  return { cx: 50 + Math.cos(angle) * 26, cy: 50 + Math.sin(angle) * 26 };
});

const SEAL = {
  // A film reel
  art: (
    <span className="hw-wax block h-full w-full rounded-full bg-(--hw-primary)">
      <svg viewBox="0 0 100 100" className="h-full w-full text-(--hw-bg)" fill="currentColor">
        {REEL_HOLES.map((hole, index) => (
          <circle key={index} cx={hole.cx.toFixed(1)} cy={hole.cy.toFixed(1)} r="10" />
        ))}
        <circle cx="50" cy="50" r="5" />
      </svg>
    </span>
  ),
  doorArt: (
    <>
      <span className="absolute inset-y-0 left-0 w-10 bg-(--hw-primary)">
        <span className="hw-sprockets absolute inset-y-0 left-3 w-4 rounded-xs" />
      </span>
      <span className="absolute inset-y-0 right-0 w-10 bg-(--hw-primary)">
        <span className="hw-sprockets absolute inset-y-0 right-3 w-4 rounded-xs" />
      </span>
    </>
  ),
};

export function VintageFilmTheme(props: WeddingThemeProps) {
  return <InvitationShell {...props} sections={SECTIONS} seal={SEAL} />;
}
