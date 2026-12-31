"use client";

import * as React from "react";
import { NEO_TRADITIONAL_PRESETS } from "../../presets/neo-traditional";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { createFamily } from "../../shared/family";
import { FamilyColumns } from "../../shared/FamilyColumns";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { CoverPhoto, DateLine } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { DoubleJoy, CardFrame } from "../../shared/ornaments";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { Seal } from "../../shared/Seal";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";

/** Son Sắt: an Indochine wedding card on ivory paper. A moon gate, a painted lotus pond, vermilion names. */

const HEADING = "hw-display text-center text-3xl leading-snug font-semibold text-(--hw-primary)";
const SOLID_BUTTON = "bg-(--hw-primary) px-8 text-(--hw-on-primary)";
/** A square with its four corners notched. */
const NOTCHED =
  "[clip-path:polygon(18px_0,calc(100%-18px)_0,calc(100%-18px)_18px,100%_18px,100%_calc(100%-18px),calc(100%-18px)_calc(100%-18px),calc(100%-18px)_100%,18px_100%,18px_calc(100%-18px),0_calc(100%-18px),0_18px,18px_18px)]";

function Divider() {
  return (
    <span aria-hidden="true" className="flex items-center justify-center gap-2 text-(--hw-accent)">
      <span className="h-px w-16 bg-current" />
      <span className="h-2 w-2 rotate-45 border border-current" />
      <span className="h-px w-16 bg-current" />
    </span>
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden pt-9 text-center">
      <Reveal isFirstScreen className="relative z-10 px-6">
        <p className="mx-auto max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance text-(--hw-muted)">
          {guest ? `Kính mời ${guest.name}` : tagline}
        </p>
        <h1 className="hw-display mt-3 text-[calc(clamp(2.5rem,12cqw,4rem)*var(--hw-fit))] leading-[1.1] font-medium text-(--hw-primary)">
          <span className="block">{groomName}</span>
          <span className="block text-[0.45em] font-normal text-(--hw-muted) italic">và</span>
          <span className="block">{brideName}</span>
        </h1>
        <DateLine className="mx-auto mt-4 max-w-xs" />
        {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </Reveal>

      <div className="relative mt-5 h-[calc(var(--hw-screen)*0.6)]">
        {/* A moon gate, as in the garden houses of Huế */}
        <div className="absolute top-0 left-1/2 aspect-square w-[min(80%,calc(var(--hw-screen)*0.4))] -translate-x-1/2 rounded-full p-2 ring-1 ring-(--hw-primary)/60">
          <div className="h-full w-full overflow-hidden rounded-full shadow-[inset_0_0_0_3px_var(--hw-primary)] ring-3 ring-(--hw-primary)">
            {coverImageUrl ? (
              <CoverPhoto className="hw-breathe h-full w-full" />
            ) : (
              <div className="hw-tint-strong flex h-full items-center justify-center">
                <DoubleJoy className="h-2/3 text-(--hw-primary)" />
              </div>
            )}
          </div>
        </div>
        <img
          src="/art/lotus-pond.webp"
          alt=""
          className="absolute -bottom-[7%] left-1/2 w-[112%] max-w-none -translate-x-1/2"
        />
      </div>
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const units = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="bg-(--hw-primary) px-6 py-10 text-(--hw-on-primary)">
      <div className="mx-auto grid max-w-md grid-cols-4 divide-x divide-current/30 border-y border-current/40 py-5 text-center">
        {units.map((unit) => (
          <p key={unit.label}>
            {/* The server and the browser render at different seconds */}
            <span
              suppressHydrationWarning
              className="hw-display block text-4xl leading-none font-semibold tabular-nums"
            >
              {String(unit.value).padStart(2, "0")}
            </span>
            <span className="mt-2 block text-sm opacity-85">{unit.label}</span>
          </p>
        ))}
      </div>
    </section>
  );
}

function LoveStory() {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="px-8 py-16">
      <h2 className={HEADING}>Duyên lành se kết</h2>
      <div className="mt-8 space-y-10">
        {data.loveStory.map((chapter) => (
          <Reveal key={chapter.id}>
            <article className="text-center">
              <Divider />
              <h3 className="hw-display mt-6 text-2xl leading-snug font-semibold">{chapter.title}</h3>
              <p className="text-sm text-(--hw-primary)">{chapter.dateLabel}</p>
              {chapter.imageUrl && (
                <div className="mx-auto mt-5 w-[70%] border border-(--hw-accent) p-1.5">
                  <img
                    src={chapter.imageUrl}
                    alt={chapter.title}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
              )}
              <p className="mx-auto mt-4 max-w-[40ch] text-[0.95rem] leading-relaxed text-(--hw-muted)">
                {chapter.story}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function EventInfo() {
  const { guest } = useInvitation();
  const { events, filter } = useCeremonies();
  return (
    <section className="px-5 py-16">
      <WeddingCalendar
        className="mx-auto mb-16 max-w-sm"
        titleClassName="hw-display text-center text-3xl font-semibold text-(--hw-primary)"
      />
      <h2 className={HEADING}>Trân trọng báo tin</h2>
      <FamilyColumns className="mt-6" labelClassName="hw-display text-xl font-semibold text-(--hw-primary)" />
      <SideFilter
        filter={filter}
        className="mx-auto mt-6 grid max-w-sm grid-cols-3 border border-(--hw-accent)"
        tabClassName="px-2"
        activeClassName="bg-(--hw-primary) text-(--hw-on-primary)"
        idleClassName="text-(--hw-muted)"
      />
      <div className="mt-7 space-y-7">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className="relative bg-(--hw-surface) px-8 py-14 text-center">
              <CardFrame />
              <p className="text-sm text-(--hw-muted)">
                Kính mời {guest?.name ?? "quý khách"} tới dự
              </p>
              <h3 className="hw-display mt-2 text-3xl leading-tight font-semibold text-(--hw-primary) text-balance">
                {event.title}
              </h3>
              {/* The date block of a printed Vietnamese card: weekday | day | month */}
              {date && (
                <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center">
                  <p className="border-y border-(--hw-accent) py-2 text-sm">{date.weekday}</p>
                  <p className="hw-display px-4 text-6xl leading-none font-semibold text-(--hw-primary) tabular-nums">
                    {date.day}
                  </p>
                  <p className="border-y border-(--hw-accent) py-2 text-sm">Tháng {date.month}</p>
                </div>
              )}
              <p className="mt-4 text-sm font-medium">{event.timeLabel}</p>
              {event.lunarDateLabel && (
                <p className="text-sm text-(--hw-muted)">Nhằm ngày {event.lunarDateLabel}</p>
              )}
              <p className="mt-5 text-base font-semibold">{event.venueName}</p>
              <p className="mt-1 text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
              <EventActions
                event={event}
                index={index}
                className="mt-4 flex flex-wrap justify-center gap-2"
                linkClassName="border border-(--hw-accent) px-3 text-(--hw-primary)"
              />
            </Reveal>
          );
        })}
      </div>
      <DressCode className="mt-14" />
    </section>
  );
}

function Gallery() {
  const { data } = useInvitation();
  if (data.gallery.length === 0) return null;
  const hasOddCount = data.gallery.length % 2 === 1;
  return (
    <section className="px-6 py-16">
      <h2 className={HEADING}>Khung ảnh kỷ niệm</h2>
      <div className="mt-7 grid grid-cols-2 items-center gap-3">
        {data.gallery.map((image, index) => {
          // The first photo spans both columns when that keeps the rows even
          const isWide = hasOddCount && index === 0;
          return (
            <Reveal key={image.id} className={isWide ? "col-span-2" : ""}>
              <figure className="border border-(--hw-accent) bg-(--hw-surface) p-1.5">
                <PhotoButton image={image} index={index} isLarge={isWide} className="w-full" />
                {image.caption && (
                  <figcaption className="pt-2 pb-1 text-center text-xs text-(--hw-muted)">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Rsvp() {
  const { openRsvp } = useInvitation();
  return (
    <section className="relative bg-(--hw-primary) px-10 py-20 text-center text-(--hw-on-primary)">
      <CardFrame />
      <h2 className="hw-display text-3xl leading-snug font-semibold text-balance">
        Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình
      </h2>
      <button
        type="button"
        onClick={openRsvp}
        className="mt-8 min-h-12 border border-(--hw-accent) bg-(--hw-surface) px-8 text-sm font-semibold text-(--hw-text)"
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
      <h2 className={HEADING}>Lời chúc trăm năm</h2>
      <GuestbookForm
        book={book}
        className="mt-7 space-y-3 text-center"
        fieldClassName="border border-(--hw-accent) bg-(--hw-surface) px-4 py-3"
        buttonClassName={SOLID_BUTTON}
      />
      <div className="mt-8 space-y-3">
        {book.wishes.map((wish) => (
          <blockquote
            key={wish.id}
            className="border-x-4 border-double border-(--hw-accent) bg-(--hw-surface) px-6 py-5 text-center"
          >
            <p className="text-base leading-relaxed">{wish.message}</p>
            <footer className="mt-2 text-sm font-semibold text-(--hw-primary)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="px-6 pt-4 pb-24 text-center">
      {/* A red lucky-money envelope */}
      <button
        type="button"
        onClick={openGift}
        className="relative mx-auto flex h-64 w-44 flex-col items-center justify-end overflow-hidden rounded-md bg-(--hw-primary) pb-7 text-(--hw-on-primary) shadow-xl"
      >
        <span className="absolute inset-x-0 top-0 h-16 rounded-b-[50%] border-b border-(--hw-accent) bg-black/15" />
        <DoubleJoy className="absolute top-24 h-14 w-auto text-(--hw-accent)" />
        <span className="hw-display text-2xl font-semibold">Mừng cưới</span>
        <span className="text-sm opacity-85">Xem mã VietQR</span>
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
  art: <Seal motif="joy" />,
  doorArt: (
    <div className="hw-paper absolute inset-0">
      <CardFrame />
    </div>
  ),
};

function NeoTraditionalTheme(props: WeddingThemeProps) {
  return (
    <InvitationShell
      {...props} reveal="unfold"
      sections={SECTIONS}
      seal={SEAL}
      backdrop={<div className="hw-paper pointer-events-none absolute inset-0" />}
    />
  );
}

export default createFamily(NEO_TRADITIONAL_PRESETS, () => NeoTraditionalTheme);
