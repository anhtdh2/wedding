"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { Reveal } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";

/** Nắng Sớm Seoul: a Korean studio lookbook. One photo per screen, milk white, hairlines, much air. */

const HAIRLINE = "border-(--hw-text)/15";
const HEADING = "hw-display text-[clamp(1.9rem,8.6cqw,2.75rem)] leading-[1.25] font-light text-balance";

/** Morning light through a window, falling across the page. */
function WindowLight({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute block h-72 w-56 -skew-x-12 opacity-60 blur-md [background:linear-gradient(var(--hw-surface),var(--hw-surface))_0_0/46%_30%_no-repeat,linear-gradient(var(--hw-surface),var(--hw-surface))_100%_0/46%_30%_no-repeat,linear-gradient(var(--hw-surface),var(--hw-surface))_0_50%/46%_30%_no-repeat,linear-gradient(var(--hw-surface),var(--hw-surface))_100%_50%/46%_30%_no-repeat] ${className}`}
    />
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-end overflow-hidden">
      {coverImageUrl ? (
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={coverImageUrl}
            alt={`${groomName} và ${brideName}`}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
          {/* The photo dissolves into the page where the names begin */}
          <div className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-(--hw-bg) from-38% to-transparent" />
        </div>
      ) : (
        <div className="hw-tint absolute inset-0">
          <WindowLight className="top-24 left-1/4" />
        </div>
      )}

      <Reveal className="relative px-7 pb-24 text-center">
        <h1 className="hw-display text-[clamp(2.1rem,10cqw,3.4rem)] leading-[1.18] font-light">
          <span className="inline-block">{groomName}</span>
          <span className="mx-3 inline-block text-[0.6em] text-(--hw-accent)">&amp;</span>
          <span className="inline-block">{brideName}</span>
        </h1>
        <p className="mt-3 text-base tabular-nums">{weddingDateLabel}</p>
        <div className={`mx-auto mt-5 max-w-xs border-t pt-4 ${HAIRLINE}`}>
          {guest && <p className="hw-display text-xl leading-snug">Gửi {guest.name}</p>}
          <p className="mt-1 text-sm leading-relaxed text-balance text-(--hw-muted)">{tagline}</p>
          {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </div>
      </Reveal>
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const [days, hours, minutes] = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="relative overflow-hidden px-9 py-20">
      <WindowLight className="-top-10 -right-10" />
      <Reveal className="relative mx-auto max-w-sm">
        <WeddingCalendar titleClassName="hw-display pb-6 text-center text-3xl font-light" />
        <p className={`mt-8 border-t pt-6 text-center text-sm text-balance text-(--hw-muted) ${HAIRLINE}`}>
          Còn{" "}
          {/* The server and the browser render at different seconds */}
          <span suppressHydrationWarning className="hw-display text-2xl text-(--hw-text)">
            {days?.value} ngày {hours?.value} giờ {minutes?.value} phút
          </span>{" "}
          là tới ngày cưới
        </p>
      </Reveal>
    </section>
  );
}

function LoveStory() {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="py-16">
      <h2 className={`px-7 ${HEADING}`}>Chuyện tụi mình</h2>
      <div className="mt-10 space-y-16">
        {data.loveStory.map((chapter, index) => {
          const isRight = index % 2 === 1;
          return (
            <Reveal key={chapter.id}>
              <article>
                {chapter.imageUrl && (
                  <img
                    src={chapter.imageUrl}
                    alt={chapter.title}
                    loading="lazy"
                    className={`aspect-[4/5] w-[82%] object-cover ${isRight ? "ml-auto" : ""}`}
                  />
                )}
                <div className={`mt-5 w-[82%] px-7 ${isRight ? "ml-auto text-right" : ""}`}>
                  <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
                  <h3 className="hw-display mt-1 text-2xl leading-snug font-light">{chapter.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function EventInfo() {
  const { events, filter } = useCeremonies();
  return (
    <section className="px-7 py-16">
      <h2 className={HEADING}>Hẹn gặp bạn ở đây</h2>
      <SideFilter
        filter={filter}
        className="mt-5 flex gap-6"
        tabClassName="border-b"
        activeClassName="border-(--hw-text)"
        idleClassName="border-transparent text-(--hw-muted)"
      />
      <div className="mt-8">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className={`border-t py-9 last:border-b ${HAIRLINE}`}>
              <div className="flex items-start justify-between gap-5">
                <h3 className="hw-display text-2xl leading-snug font-light text-balance">
                  {event.title}
                </h3>
                {date && (
                  <p className="hw-display shrink-0 text-2xl leading-snug font-light tabular-nums">
                    {date.day}.{date.month}
                  </p>
                )}
              </div>
              <p className="mt-3 text-sm">{event.timeLabel}</p>
              {event.lunarDateLabel && (
                <p className="text-sm text-(--hw-muted)">Âm lịch: {event.lunarDateLabel}</p>
              )}
              <p className="mt-4 text-sm font-medium">{event.venueName}</p>
              <p className="text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
              <EventActions
                event={event}
                index={index}
                className="mt-3 flex flex-wrap gap-x-5"
                linkClassName="text-(--hw-accent)"
              />
            </Reveal>
          );
        })}
      </div>
      <DressCode className="mt-16" titleClassName="hw-display text-2xl font-light" />
    </section>
  );
}

/** A lookbook leafed through sideways, one page at a time. */
function Gallery() {
  const { data } = useInvitation();
  if (data.gallery.length === 0) return null;
  return (
    <section className="py-16">
      <div className="flex items-baseline justify-between gap-4 px-7">
        <h2 className={HEADING}>Lookbook</h2>
        <p className="shrink-0 text-sm text-(--hw-muted)">Vuốt ngang, {data.gallery.length} ảnh</p>
      </div>
      <div className="mt-7 flex snap-x snap-mandatory scroll-px-7 items-end gap-3 overflow-x-auto px-7 pb-4 [scrollbar-width:none]">
        {data.gallery.map((image, index) => (
          <figure
            key={image.id}
            className={`shrink-0 snap-start ${image.aspectRatio === "landscape" ? "w-[88cqw]" : "w-[70cqw]"}`}
          >
            <PhotoButton image={image} index={index} isLarge className="w-full" />
            <figcaption className="mt-3 flex min-h-5 justify-between gap-3 text-xs text-(--hw-muted)">
              <span>{image.caption}</span>
              <span className="tabular-nums">
                {index + 1}/{data.gallery.length}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Rsvp() {
  const { openRsvp } = useInvitation();
  return (
    <section className="hw-tint relative overflow-hidden px-7 py-24 text-center">
      <WindowLight className="top-0 left-6" />
      <h2 className={`relative ${HEADING}`}>Bạn tới chung vui với tụi mình nhé?</h2>
      <p className="relative mx-auto mt-3 max-w-[32ch] text-sm leading-relaxed text-(--hw-muted)">
        Báo trước một tiếng để tụi mình giữ chỗ ngồi đẹp cho bạn.
      </p>
      <button
        type="button"
        onClick={openRsvp}
        className="relative mt-7 min-h-12 rounded-full bg-(--hw-primary) px-9 text-sm font-medium text-(--hw-on-primary)"
      >
        Xác nhận tham dự
      </button>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-7 py-16">
      <h2 className={HEADING}>Viết cho tụi mình vài dòng</h2>
      <GuestbookForm
        book={book}
        className="mt-6 space-y-3"
        fieldClassName={`border-b py-3 ${HAIRLINE}`}
        buttonClassName="rounded-full border border-(--hw-text)/40 px-7"
      />
      <div className="mt-10">
        {book.wishes.map((wish) => (
          <blockquote key={wish.id} className={`border-t py-6 ${HAIRLINE}`}>
            <p className="text-[0.95rem] leading-relaxed">{wish.message}</p>
            <footer className="mt-2 text-sm text-(--hw-muted)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="px-7 pt-4 pb-20">
      <button
        type="button"
        onClick={openGift}
        className={`flex min-h-20 w-full items-center justify-between border-y text-left ${HAIRLINE}`}
      >
        <span>
          <span className="hw-display block text-2xl font-light">Gửi quà mừng</span>
          <span className="block text-sm text-(--hw-muted)">Quét mã QR của Nhà Trai hoặc Nhà Gái</span>
        </span>
        <ArrowRight className="h-5 w-5" />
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
    <span className="hw-wax flex h-full w-full items-center justify-center rounded-full bg-(--hw-primary) text-(--hw-on-primary)">
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-14 w-14">
        <path d="M12 20.4C6 16 2.6 12.7 2.6 8.7c0-2.8 2.2-5 4.9-5 1.8 0 3.5 1 4.5 2.6 1-1.6 2.7-2.6 4.5-2.6 2.7 0 4.9 2.2 4.9 5 0 4-3.4 7.3-9.4 11.7Z" />
      </svg>
    </span>
  ),
  doorArt: <WindowLight className="top-16 right-10" />,
};

export function SeoulLookbookTheme(props: WeddingThemeProps) {
  return <InvitationShell {...props} sections={SECTIONS} seal={SEAL} />;
}
