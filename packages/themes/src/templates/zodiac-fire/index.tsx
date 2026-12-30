"use client";

import * as React from "react";
import { DressCode } from "../../shared/DressCode";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { Reveal } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";

/** Solstice Flame: an exhibition in sunlight. Arches, thin sun rings, warm light from above. */

const ARCH = "rounded-t-full";
const HEADING = "hw-display text-center text-4xl leading-tight font-light text-balance";
const SOLID_BUTTON = "rounded-full bg-(--hw-primary) px-8 text-(--hw-on-primary)";

const RAYS = Array.from({ length: 72 }, (_, i) => {
  const angle = (i / 72) * Math.PI * 2;
  const outer = i % 6 === 0 ? 98 : i % 2 === 0 ? 88 : 82;
  const at = (radius: number) =>
    `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`;
  return `M${at(76)}L${at(outer)}`;
}).join("");

function SunRings({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-100 -100 200 200"
      fill="none"
      stroke="currentColor"
      className={`pointer-events-none text-(--hw-accent) ${className}`}
    >
      <circle r="58" strokeWidth="0.3" />
      <circle r="66" strokeWidth="0.3" />
      <circle r="72" strokeWidth="0.6" />
      <path d={RAYS} strokeWidth="0.35" />
    </svg>
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;

  return (
    <section className="hw-glow relative flex min-h-(--hw-screen) flex-col items-center justify-center overflow-hidden px-6 py-14 text-center">
      <div className="relative w-[64%] max-w-[320px]">
        <SunRings className="hw-spin absolute top-[36%] left-1/2 -mt-[85%] -ml-[85%] h-auto w-[170%] opacity-60" />
        <Reveal className={`relative border border-(--hw-accent)/70 p-2 ${ARCH}`}>
          <div className={`hw-tint-strong aspect-[3/4] overflow-hidden ${ARCH}`}>
            {coverImageUrl ? (
              <img
                src={coverImageUrl}
                alt={`${groomName} và ${brideName}`}
                fetchPriority="high"
                className="hw-drift h-full w-full object-cover"
              />
            ) : (
              // No photo yet: a sun resting on the horizon
              <div className="relative h-full bg-linear-to-t from-(--hw-surface) to-(--hw-primary)">
                <span className="absolute top-[34%] left-1/2 h-32 w-32 -translate-x-1/2 rounded-full bg-(--hw-accent)" />
                <span className="absolute inset-x-0 bottom-0 h-[38%] bg-(--hw-surface)" />
              </div>
            )}
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.2} className="relative mt-9">
        {guest && <p className="mb-4 text-base text-(--hw-accent)">Kính mời {guest.name}</p>}
        <h1 className="hw-display text-[clamp(2.5rem,12cqw,4rem)] leading-[1.12] font-light">
          <span className="inline-block">{groomName}</span>
          <span className="mx-2 inline-block text-(--hw-accent)">&amp;</span>
          <span className="inline-block">{brideName}</span>
        </h1>
      </Reveal>
      <Reveal delay={0.35} className="relative mt-4 space-y-3">
        <p className="text-lg text-(--hw-accent) tabular-nums">{weddingDateLabel}</p>
        <p className="mx-auto max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">{tagline}</p>
        {astrologyBadge && <p className="text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </Reveal>
    </section>
  );
}

const DIAL_LENGTH = 2 * Math.PI * 34;

function Countdown() {
  const { data } = useInvitation();
  const units = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="px-5 py-14">
      <div className="mx-auto grid max-w-md grid-cols-4 gap-3">
        {units.map((unit) => (
          <div key={unit.label} className="relative aspect-square">
            <svg aria-hidden="true" viewBox="0 0 72 72" fill="none" className="h-full w-full -rotate-90">
              <circle cx="36" cy="36" r="34" className="stroke-(--hw-accent)/25" />
              <circle
                suppressHydrationWarning
                cx="36"
                cy="36"
                r="34"
                strokeWidth="1.6"
                strokeDasharray={DIAL_LENGTH.toFixed(1)}
                strokeDashoffset={(DIAL_LENGTH * (1 - unit.progress)).toFixed(1)}
                className="stroke-(--hw-accent)"
              />
            </svg>
            <p className="absolute inset-0 flex flex-col items-center justify-center">
              {/* The server and the browser render at different seconds */}
              <span suppressHydrationWarning className="hw-display text-2xl leading-none tabular-nums">
                {unit.value}
              </span>
              <span className="mt-1 text-xs text-(--hw-muted)">{unit.label}</span>
            </p>
          </div>
        ))}
      </div>
      <WeddingCalendar
        marker="heart"
        className="mx-auto mt-12 max-w-sm"
        titleClassName="hw-display text-center text-3xl font-light"
      />
    </section>
  );
}

function LoveStory() {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="px-6 py-16">
      <h2 className={HEADING}>Triển lãm của hai ta</h2>
      <div className="relative mt-12 space-y-14">
        <span className="absolute inset-y-0 left-1/2 w-px bg-linear-to-b from-(--hw-accent) to-transparent opacity-50" />
        {data.loveStory.map((chapter) => (
          <Reveal key={chapter.id} className="relative text-center">
            {chapter.imageUrl ? (
              <div className={`mx-auto w-[62%] border border-(--hw-accent)/60 bg-(--hw-bg) p-1.5 ${ARCH}`}>
                <img
                  src={chapter.imageUrl}
                  alt={chapter.title}
                  loading="lazy"
                  className={`aspect-[3/4] w-full object-cover ${ARCH}`}
                />
              </div>
            ) : (
              <SunRings className="mx-auto h-20 w-20 rounded-full bg-(--hw-bg)" />
            )}
            {/* The plaque beside an exhibited piece */}
            <article className="hw-tint relative mx-auto mt-4 max-w-sm rounded-sm px-6 py-5">
              <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
              <h3 className="hw-display mt-1 text-2xl leading-snug">{chapter.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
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
    <section className="px-6 py-16">
      <h2 className={HEADING}>Hẹn ngày chung vui</h2>
      <SideFilter
        filter={filter}
        className="mt-6 flex justify-center gap-2"
        tabClassName="rounded-full border px-4"
        activeClassName="border-(--hw-primary) bg-(--hw-primary) text-(--hw-on-primary)"
        idleClassName="border-(--hw-accent)/35 text-(--hw-muted)"
      />
      <div className="mt-8 space-y-8">
        {events.map(({ event, index }) => (
          <Reveal
            key={index}
            className="hw-glow relative overflow-hidden rounded-t-[11rem] rounded-b-2xl border border-(--hw-accent)/40 bg-(--hw-surface) px-6 pt-32 pb-7 text-center"
          >
            <SunRings className="absolute -top-28 left-1/2 h-56 w-56 -translate-x-1/2" />
            <h3 className="hw-display text-3xl leading-tight font-light text-balance">{event.title}</h3>
            <p className="mt-3 text-base text-(--hw-accent)">{event.timeLabel}</p>
            {event.lunarDateLabel && (
              <p className="mt-0.5 text-sm text-(--hw-muted)">Tức ngày {event.lunarDateLabel}</p>
            )}
            <p className="mt-5 font-medium">{event.venueName}</p>
            <p className="mt-1 text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
            <EventActions
              event={event}
              index={index}
              className="mt-4 flex flex-wrap justify-center gap-2"
              linkClassName="rounded-full border border-(--hw-accent)/50 px-4 text-(--hw-accent)"
            />
          </Reveal>
        ))}
      </div>
      <DressCode className="mt-14" />
    </section>
  );
}

function Gallery() {
  const { data } = useInvitation();
  if (data.gallery.length === 0) return null;
  return (
    <section className="px-5 py-16">
      <h2 className={HEADING}>Phòng tranh</h2>
      <div className="mt-8 columns-2 gap-3">
        {data.gallery.map((image, index) => (
          <Reveal key={image.id} delay={(index % 2) * 0.12} className="mb-5 break-inside-avoid">
            <figure>
              <PhotoButton
                image={image}
                index={index}
                className={`w-full ${image.aspectRatio === "portrait" ? ARCH : "rounded-lg"}`}
              />
              {image.caption && (
                <figcaption className="mt-2 text-center text-xs text-(--hw-muted)">
                  {image.caption}
                </figcaption>
              )}
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Rsvp() {
  const { openRsvp } = useInvitation();
  return (
    <section className="hw-glow-bottom relative overflow-hidden px-6 pt-20 pb-48 text-center">
      <SunRings className="hw-spin absolute -bottom-52 left-1/2 -ml-52 h-104 w-104 opacity-70" />
      <h2 className={HEADING}>Bạn là một tia nắng của ngày vui</h2>
      <p className="mx-auto mt-3 max-w-[34ch] text-sm leading-relaxed text-(--hw-muted)">
        Cho chúng tôi biết bạn có thể tới, để ghế của bạn luôn sẵn sàng.
      </p>
      <button
        type="button"
        onClick={openRsvp}
        className={`relative mt-7 min-h-12 text-base font-medium ${SOLID_BUTTON}`}
      >
        Xác nhận tham dự
      </button>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-6 py-16">
      <h2 className={HEADING}>Sổ lưu bút</h2>
      <GuestbookForm
        book={book}
        className="mt-7 space-y-3 text-center"
        fieldClassName="rounded-2xl border border-(--hw-accent)/35 px-4 py-3"
        buttonClassName={SOLID_BUTTON}
      />
      <div className="mt-9 space-y-6">
        {book.wishes.map((wish) => (
          <blockquote key={wish.id} className="text-center">
            <p className="hw-display text-xl leading-relaxed">{wish.message}</p>
            <footer className="mt-1 text-sm text-(--hw-accent)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="px-6 pt-8 pb-24 text-center">
      <button
        type="button"
        onClick={openGift}
        className="hw-tint relative mx-auto flex h-40 w-64 flex-col items-center justify-end overflow-hidden rounded-t-full border border-(--hw-accent)/50 pb-6"
      >
        <SunRings className="absolute -top-2 left-1/2 h-28 w-28 -translate-x-1/2 opacity-70" />
        <span className="hw-display relative text-2xl">Mừng cưới</span>
        <span className="relative text-sm text-(--hw-accent)">Xem mã VietQR</span>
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
  art: (
    <span className="hw-wax relative block h-full w-full rounded-[48%_52%_50%_50%/52%_47%_53%_48%] bg-(--hw-primary)">
      <svg
        viewBox="-100 -100 200 200"
        fill="none"
        stroke="currentColor"
        className="absolute inset-3 text-(--hw-on-primary) opacity-80"
      >
        <circle r="96" strokeWidth="2" />
        <circle r="34" strokeWidth="3" />
        {/* Every ray of the page's sun, scaled down onto the wax */}
        <path d={RAYS} strokeWidth="2.6" transform="scale(0.88)" />
        <path d="M-64 0H-44M44 0H64M0-64V-44M0 44V64M-45-45L-31-31M31 31L45 45M-45 45L-31 31M31-31L45-45" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </span>
  ),
  doorArt: (
    <div className="hw-glow absolute inset-0">
      <SunRings className="absolute top-1/2 left-1/2 h-[44rem] w-[44rem] -translate-x-1/2 -translate-y-1/2 opacity-45" />
    </div>
  ),
};

export function ZodiacFireTheme(props: WeddingThemeProps) {
  return <InvitationShell {...props} sections={SECTIONS} seal={SEAL} />;
}
