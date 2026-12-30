"use client";

import * as React from "react";
import { DressCode } from "../../shared/DressCode";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { Reveal } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { StarField } from "../../shared/StarField";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";

/** Lunar Tide: a night film by the sea. Full-bleed frames, a moon, everything edged with waves. */

const HEADING = "hw-display text-4xl leading-tight text-balance";
const SOLID_BUTTON = "rounded-full bg-(--hw-primary) px-8 text-(--hw-on-primary)";

function WaveEdge({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 28"
      preserveAspectRatio="none"
      fill="currentColor"
      className={`block h-7 w-full text-(--hw-surface) ${className}`}
    >
      <path d="M0 28.5V14C50 2 100 2 150 13S260 26 310 12 380 6 400 12V28.5Z" />
    </svg>
  );
}

function Moon({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded-full bg-(--hw-accent) shadow-[0_0_70px_var(--hw-primary),inset_-18px_-10px_36px_var(--hw-primary)] ${className}`}
    />
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-end overflow-hidden px-7 pb-20">
      {coverImageUrl ? (
        <div className="absolute inset-x-0 top-0 h-[70%] overflow-hidden">
          <img
            src={coverImageUrl}
            alt={`${groomName} và ${brideName}`}
            fetchPriority="high"
            className="hw-drift h-full w-full object-cover"
          />
          <div className="hw-fade-to-bg absolute inset-0" />
        </div>
      ) : (
        <Moon className="absolute top-[12%] right-[12%] h-44 w-44" />
      )}

      <Reveal className="relative">
        {guest && <p className="mb-5 text-base text-(--hw-accent) [text-shadow:0_0_10px_var(--hw-bg)]">Kính mời {guest.name}</p>}
        <h1 className="hw-display text-[clamp(2.5rem,12.4cqw,4.25rem)] leading-[1.14]">
          <span className="block">{groomName}</span>
          <span className="block pl-[8%]">
            <span className="text-(--hw-primary)">&amp; </span>
            {brideName}
          </span>
        </h1>
        <p className="mt-6 text-lg tabular-nums">{weddingDateLabel}</p>
        <p className="mt-2 max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">{tagline}</p>
        {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </Reveal>
      <span aria-hidden="true" className="hw-wave-x absolute inset-x-0 bottom-6 h-4 bg-(--hw-primary)" />
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const units = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="px-7 py-14">
      <div className="flex items-baseline justify-between">
        {units.map((unit, index) => (
          // Each number sits a little lower or higher, like floats on water
          <p key={unit.label} className={index % 2 === 0 ? "" : "translate-y-4"}>
            {/* The server and the browser render at different seconds */}
            <span
              suppressHydrationWarning
              className="hw-display block text-[clamp(2.25rem,11cqw,3.75rem)] leading-none tabular-nums"
            >
              {String(unit.value).padStart(2, "0")}
            </span>
            <span className="mt-2 block text-sm text-(--hw-muted)">{unit.label}</span>
          </p>
        ))}
      </div>
      <span aria-hidden="true" className="hw-wave-x mt-10 block h-4 bg-(--hw-accent)/60" />
      <WeddingCalendar
        marker="heart"
        className="mx-auto mt-12 max-w-sm"
        titleClassName="hw-display text-left text-3xl"
      />
    </section>
  );
}

function LoveStory() {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="px-7 py-16">
      <h2 className={HEADING}>Con nước đưa ta về bên nhau</h2>
      <div className="relative mt-10 space-y-14 pl-10">
        <span aria-hidden="true" className="hw-wave-y absolute inset-y-0 left-0 w-4 bg-(--hw-primary)" />
        {data.loveStory.map((chapter, index) => (
          <Reveal key={chapter.id} className="relative">
            <Moon className="absolute top-1.5 -left-[2.4rem] h-3.5 w-3.5" />
            <article>
              <p className="text-sm text-(--hw-primary)">{chapter.dateLabel}</p>
              <h3 className="hw-display mt-1 text-2xl leading-snug">{chapter.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
              {chapter.imageUrl && (
                <img
                  src={chapter.imageUrl}
                  alt={chapter.title}
                  loading="lazy"
                  className={`mt-5 aspect-[3/4] w-[84%] object-cover ${
                    index % 2 === 0
                      ? "rounded-[42%_58%_46%_54%/28%_24%_76%_72%]"
                      : "ml-auto rounded-[56%_44%_58%_42%/24%_30%_70%_76%]"
                  }`}
                />
              )}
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
    <section className="py-16">
      <div className="px-7">
        <h2 className={HEADING}>Ngày hẹn ước</h2>
        <SideFilter
          filter={filter}
          className="mt-6 flex gap-6"
          tabClassName=""
          activeClassName="text-(--hw-accent) underline decoration-wavy decoration-(--hw-primary) decoration-1 underline-offset-8"
          idleClassName="text-(--hw-muted)"
        />
      </div>
      <div className="mt-8 space-y-10">
        {events.map(({ event, index }) => (
          <Reveal key={index} className={index % 2 === 0 ? "pr-7" : "pl-7"}>
            <WaveEdge className={index % 2 === 0 ? "" : "-scale-x-100"} />
            <div className="bg-(--hw-surface) px-7 pt-4 pb-6">
              <h3 className="hw-display text-2xl leading-snug text-balance">{event.title}</h3>
              <p className="mt-3 text-base text-(--hw-accent)">{event.timeLabel}</p>
              {event.lunarDateLabel && (
                <p className="text-sm text-(--hw-muted)">Tức ngày {event.lunarDateLabel}</p>
              )}
              <p className="mt-4 font-medium">{event.venueName}</p>
              <p className="mt-1 text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
              <EventActions
                event={event}
                index={index}
                className="mt-3 flex flex-wrap gap-x-5"
                linkClassName="text-(--hw-primary)"
              />
            </div>
            <WaveEdge className="rotate-180" />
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
    <section className="py-16">
      <h2 className={`px-7 ${HEADING}`}>Những thước phim</h2>
      {/* A strip of film: every frame is the same height, whatever its shape */}
      <div className="mt-8 flex snap-x snap-mandatory scroll-px-7 gap-3 overflow-x-auto px-7 pb-3 [scrollbar-width:none]">
        {data.gallery.map((image, index) => (
          <figure key={image.id} className="w-min shrink-0 snap-start">
            <PhotoButton image={image} index={index} isLarge className="h-80 rounded-[1.75rem]" />
            {image.caption && (
              <figcaption className="mt-3 text-sm text-(--hw-muted)">{image.caption}</figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}

function Rsvp() {
  const { openRsvp } = useInvitation();
  return (
    <section className="px-5 py-16">
      <Reveal className="mx-auto flex aspect-square w-full max-w-[22rem] flex-col items-center justify-center rounded-full bg-(--hw-surface) px-12 text-center shadow-[0_0_80px_-20px_var(--hw-primary),inset_-24px_-16px_60px_-30px_var(--hw-primary)]">
        <h2 className="hw-display text-3xl leading-tight text-balance">Mong được gặp bạn trong ngày vui</h2>
        <button
          type="button"
          onClick={openRsvp}
          className={`mt-6 min-h-12 text-sm font-medium ${SOLID_BUTTON}`}
        >
          Xác nhận tham dự
        </button>
      </Reveal>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-7 py-16">
      <h2 className={HEADING}>Lời chúc thả theo sóng</h2>
      <GuestbookForm
        book={book}
        className="mt-7 space-y-3"
        fieldClassName="rounded-[1.4rem] border border-(--hw-primary)/40 px-5 py-3"
        buttonClassName={SOLID_BUTTON}
      />
      <div className="mt-9 space-y-4">
        {book.wishes.map((wish, index) => (
          <blockquote
            key={wish.id}
            className={`w-[88%] bg-(--hw-surface) px-6 py-5 ${
              index % 2 === 0
                ? "rounded-[2rem_2rem_2rem_0.4rem]"
                : "ml-auto rounded-[2rem_2rem_0.4rem_2rem]"
            }`}
          >
            <p className="text-base leading-relaxed">{wish.message}</p>
            <footer className="mt-2 text-sm text-(--hw-primary)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="pt-10">
      <WaveEdge />
      <button
        type="button"
        onClick={openGift}
        className="flex w-full items-center gap-5 bg-(--hw-surface) px-7 pt-6 pb-24 text-left"
      >
        <Moon className="h-14 w-14 shrink-0" />
        <span>
          <span className="hw-display block text-2xl">Gửi quà mừng cưới</span>
          <span className="mt-1 block text-sm text-(--hw-primary)">Xem mã VietQR của hai gia đình</span>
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

const SEAL = {
  art: (
    <span className="hw-wax relative block h-full w-full overflow-hidden rounded-full bg-(--hw-primary)">
      <span className="absolute top-7 left-1/2 h-14 w-14 -translate-x-1/2 rounded-full border-2 border-(--hw-on-primary)/70" />
      <span className="hw-wave-x absolute inset-x-0 bottom-10 h-4 bg-(--hw-on-primary)" />
      <span className="hw-wave-x absolute inset-x-0 bottom-6 h-4 translate-x-4 bg-(--hw-on-primary)" />
    </span>
  ),
  doorArt: <StarField className="h-full w-full" />,
};

export function ZodiacWaterTheme(props: WeddingThemeProps) {
  return (
    <InvitationShell
      {...props}
      sections={SECTIONS}
      seal={SEAL}
      backdrop={<StarField className="fixed inset-0 h-full w-full opacity-70" />}
    />
  );
}
