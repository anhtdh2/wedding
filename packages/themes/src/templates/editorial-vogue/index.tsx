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

/** Atelier Blanc: a fashion magazine. Hairlines, sharp corners, large type, nothing centered. */

const RULE = "border-(--hw-text)/25";
const HEADING = "hw-display text-[clamp(2.25rem,10.5cqw,4rem)] leading-[1.2] text-balance";
/** Longer chapters read better as body text than as a pull-quote. */
const PULL_QUOTE_MAX_LENGTH = 130;

/** Uneven columns, repeated down the album (out of 6). */
const GALLERY_SPANS = [
  "col-span-6",
  "col-span-4",
  "col-span-2 self-end",
  "col-span-3 mt-10",
  "col-span-3",
  "col-span-5 col-start-2",
];
const LARGE_SPAN = /col-span-[56]/;

function Cover() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateIso, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;
  const date = getVietnamDateParts(weddingDateIso);

  return (
    <section className="flex min-h-(--hw-screen) flex-col px-5 pt-5 pb-10">
      {date && (
        <div className="flex items-baseline justify-between border-b-2 border-(--hw-text) pb-2 text-xs">
          <span>
            Số {date.day}/{date.month}
          </span>
          <span>{date.weekday}</span>
          <span>{date.year}</span>
        </div>
      )}

      <h1 className="hw-display relative z-10 pt-3 text-[clamp(2.75rem,13.8cqw,7rem)] leading-[1.12]">
        <span className="block">{groomName}</span>
        <span className="block text-right">
          <span className="text-(--hw-accent)">&amp; </span>
          {brideName}
        </span>
      </h1>

      <div className="mt-5 grid flex-1 grid-cols-[2.25rem_1fr] gap-x-4">
        <p className="self-end text-sm [writing-mode:vertical-rl] [text-orientation:mixed]">
          {weddingDateLabel}
        </p>
        {coverImageUrl ? (
          <div className="-mr-5 aspect-[3/4] overflow-hidden">
            <img
              src={coverImageUrl}
              alt={`${groomName} và ${brideName}`}
              fetchPriority="high"
              className="hw-drift h-full w-full object-cover"
            />
          </div>
        ) : (
          date && (
            <p
              aria-hidden="true"
              className="hw-display -mr-5 flex flex-col justify-center overflow-hidden border-y border-l border-(--hw-text)/25 bg-(--hw-surface) pl-5 text-[min(46cqw,20rem)] leading-[0.95] tabular-nums"
            >
              <span>{date.day}</span>
              <span className="text-(--hw-accent)">{date.month}</span>
            </p>
          )
        )}
      </div>

      <div className="mt-6 grid grid-cols-[2.25rem_1fr] gap-x-4">
        <div className="col-start-2 space-y-2">
          {guest && <p className="hw-display text-xl leading-snug">Kính mời {guest.name}</p>}
          <p className="max-w-[34ch] text-sm leading-relaxed text-balance text-(--hw-muted)">{tagline}</p>
          {astrologyBadge && <p className="text-xs text-(--hw-accent)">{astrologyBadge}</p>}
        </div>
      </div>
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const [days, ...clock] = useCountdown(data.heroData.weddingDateIso);

  return (
    <section className="px-5 py-14">
      <div className={`flex items-end justify-between gap-4 border-y py-6 ${RULE}`}>
        <p className="flex items-baseline gap-3">
          {/* The server and the browser render at different seconds */}
          <span
            suppressHydrationWarning
            className="hw-display text-[clamp(4rem,22cqw,9rem)] leading-none tabular-nums"
          >
            {days?.value}
          </span>
          <span className="max-w-[6ch] text-sm leading-snug">ngày nữa tới hôn lễ</span>
        </p>
        <dl className="shrink-0 space-y-1 text-right text-sm tabular-nums">
          {clock.map((unit) => (
            <div key={unit.label} className="flex justify-end gap-2">
              <dd suppressHydrationWarning>{String(unit.value).padStart(2, "0")}</dd>
              <dt className="w-8 text-left text-(--hw-muted)">{unit.label.toLowerCase()}</dt>
            </div>
          ))}
        </dl>
      </div>
      <WeddingCalendar
        marker="ring"
        className="mx-auto mt-12 max-w-sm"
        titleClassName="hw-display pb-4 text-left text-3xl"
      />
    </section>
  );
}

function LoveStory() {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;

  return (
    <section className="px-5 py-14">
      <Reveal>
        <h2 className={HEADING}>
          Trò chuyện cùng {data.heroData.groomName} và {data.heroData.brideName}
        </h2>
      </Reveal>
      <div className="mt-10">
        {data.loveStory.map((chapter, index) => {
          const isPullQuote = index % 2 === 0 && chapter.story.length <= PULL_QUOTE_MAX_LENGTH;
          return (
            <Reveal key={chapter.id} className={`border-t py-8 ${RULE}`}>
              <article>
                <header className="grid grid-cols-[5.5rem_1fr] gap-x-4">
                  <p className="pt-1 text-xs leading-relaxed text-(--hw-accent)">{chapter.dateLabel}</p>
                  <h3 className="text-base font-semibold">{chapter.title}</h3>
                </header>
                {isPullQuote ? (
                  <blockquote className="hw-display mt-6 text-[clamp(1.6rem,7.4cqw,2.75rem)] leading-[1.4]">
                    “{chapter.story}”
                  </blockquote>
                ) : (
                  <p className="mt-4 ml-[6.5rem] text-[0.95rem] leading-relaxed">{chapter.story}</p>
                )}
                {chapter.imageUrl && (
                  <img
                    src={chapter.imageUrl}
                    alt={chapter.title}
                    loading="lazy"
                    className={`mt-8 aspect-[3/4] object-cover ${
                      index % 2 === 0 ? "-ml-5 w-[78%]" : "-mr-5 ml-auto w-[62%]"
                    }`}
                  />
                )}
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
    <section className="px-5 py-14">
      <h2 className={HEADING}>Chương trình hôn lễ</h2>
      <SideFilter
        filter={filter}
        className="mt-6 flex gap-6"
        tabClassName="border-b"
        activeClassName="border-(--hw-text) font-semibold"
        idleClassName="border-transparent text-(--hw-muted)"
      />
      <div className="mt-6">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className={`grid grid-cols-[5.5rem_1fr] gap-x-4 border-t py-8 ${RULE}`}>
              <p className="hw-display text-6xl leading-none tabular-nums">
                {date?.day}
                <span className="mt-2 block text-base text-(--hw-accent)">Tháng {date?.month}</span>
              </p>
              <div className="min-w-0">
                <h3 className="hw-display text-2xl leading-snug text-balance">{event.title}</h3>
                <p className="mt-3 text-sm font-semibold">{event.timeLabel}</p>
                {event.lunarDateLabel && (
                  <p className="text-sm text-(--hw-muted)">Tức ngày {event.lunarDateLabel}</p>
                )}
                <p className="mt-3 text-sm font-semibold">{event.venueName}</p>
                <p className="text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
                <EventActions
                  event={event}
                  index={index}
                  className="mt-3 flex flex-wrap gap-x-5"
                  linkClassName="underline decoration-(--hw-accent) underline-offset-4"
                />
              </div>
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
  return (
    <section className="px-5 py-14">
      <h2 className={HEADING}>Bộ ảnh</h2>
      <div className="mt-8 grid grid-cols-6 items-start gap-x-2 gap-y-6">
        {data.gallery.map((image, index) => {
          const span = GALLERY_SPANS[index % GALLERY_SPANS.length]!;
          return (
            <Reveal key={image.id} className={span}>
              <figure>
                <PhotoButton
                  image={image}
                  index={index}
                  isLarge={LARGE_SPAN.test(span)}
                  className="w-full"
                />
                {image.caption && (
                  <figcaption className="mt-2 text-xs leading-snug text-(--hw-muted)">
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
    <section className="my-10 bg-(--hw-primary) px-5 py-16 text-(--hw-on-primary)">
      <h2 className={HEADING}>Bạn sẽ đến chứ?</h2>
      <p className="mt-4 max-w-[34ch] text-sm leading-relaxed opacity-85">
        Một lời xác nhận giúp chúng tôi chuẩn bị chỗ ngồi chu đáo cho bạn.
      </p>
      <button
        type="button"
        onClick={openRsvp}
        className="mt-8 flex min-h-14 w-full items-center justify-between border-y border-current/40 text-base font-medium"
      >
        Xác nhận tham dự <ArrowRight className="h-5 w-5" />
      </button>
    </section>
  );
}

function Letters() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-5 py-14">
      <h2 className={HEADING}>Thư gửi hai bạn</h2>
      <GuestbookForm
        book={book}
        className="mt-6 space-y-4"
        fieldClassName="border-b border-(--hw-text)/40 py-3"
        buttonClassName="bg-(--hw-text) px-8 text-(--hw-bg)"
      />
      <div className="mt-10">
        {book.wishes.map((wish) => (
          <blockquote key={wish.id} className={`border-t py-6 ${RULE}`}>
            <p className="hw-display text-lg leading-relaxed">{wish.message}</p>
            <footer className="mt-3 text-sm text-(--hw-muted)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="px-5 pt-6 pb-24">
      <button
        type="button"
        onClick={openGift}
        className="flex min-h-16 w-full items-center justify-between border-y-2 border-(--hw-text) text-left"
      >
        <span className="hw-display text-2xl">Gửi quà mừng cưới</span>
        <ArrowRight className="h-5 w-5" />
      </button>
    </section>
  );
}

const SECTIONS: ThemeSections = {
  hero: Cover,
  countdown: Countdown,
  loveStory: LoveStory,
  eventInfo: EventInfo,
  gallery: Gallery,
  rsvp: Rsvp,
  guestbook: Letters,
  weddingGift: WeddingGift,
};

const SEAL = {
  art: (
    <span className="hw-wax hw-display flex h-full w-full items-center justify-center rounded-full bg-(--hw-primary) text-5xl text-(--hw-on-primary)">
      &amp;
    </span>
  ),
  doorArt: <div className="absolute inset-5 border border-(--hw-text)/25" />,
};

export function EditorialVogueTheme(props: WeddingThemeProps) {
  return (
    <InvitationShell {...props} sections={SECTIONS} seal={SEAL} columnClassName="max-w-[680px]" />
  );
}
