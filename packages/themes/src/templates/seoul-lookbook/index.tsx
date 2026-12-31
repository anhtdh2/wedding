"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { SEOUL_LOOKBOOK_PRESETS } from "../../presets/seoul-lookbook";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { createFamily, useVariant } from "../../shared/family";
import { Flower } from "../../shared/Flower";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { CoverPhoto, ScrollCue } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { Seal } from "../../shared/Seal";
import { StarField } from "../../shared/StarField";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";
import type { LookbookVariant } from "../../variant";

/** Nắng sớm Seoul: a Korean studio lookbook. One photo per screen, milk white, hairlines, much air. */

const HAIRLINE = "border-(--hw-text)/15";
const HEADING = "hw-display text-[clamp(1.9rem,8.6cqw,2.75rem)] leading-[1.25] font-light text-balance";

/** Morning sun through the leaves outside a window, or the first snow falling past it. */
function LeafLight({ className = "opacity-60" }: { className?: string }) {
  if (useVariant<LookbookVariant>().light === "snow") {
    return <StarField className="absolute inset-0 h-full w-full text-white! drop-shadow-[0_0_3px_rgb(60_90_130/0.55)]" />;
  }
  return <div aria-hidden="true" className={`hw-leaf-light pointer-events-none absolute -inset-10 ${className}`} />;
}

function Hero() {
  const { light } = useVariant<LookbookVariant>();
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-end overflow-hidden">
      {/* The photo dissolves into the paper itself, with no edge anywhere */}
      <div className="absolute inset-x-0 top-0 h-[78%] overflow-hidden [mask-image:linear-gradient(#000_58%,rgb(0_0_0/0.55)_76%,rgb(0_0_0/0.14)_90%,transparent)]">
        {coverImageUrl ? (
          <CoverPhoto className="hw-soft-sides hw-breathe h-full w-full object-[50%_28%]" />
        ) : (
          <div className="hw-tint h-full w-full" />
        )}
      </div>
      <LeafLight className="opacity-80" />
      {light === "petals" && (
        <Flower name="branch-peach" className="-top-[3%] -right-[24%] w-[86%] drop-shadow-lg" />
      )}

      <Reveal isFirstScreen className="relative px-7 pb-8 text-center">
        <h1 className="hw-display text-[calc(clamp(2.7rem,13cqw,4.3rem)*var(--hw-fit))] leading-[1.02] font-light [text-shadow:0_0_0.35em_var(--hw-bg),0_0_0.9em_var(--hw-bg)]">
          <span className="block">{groomName}</span>
          <span className="my-1 block [font-family:var(--font-pinyon)] text-[0.62em] text-(--hw-accent)">&amp;</span>
          <span className="block">{brideName}</span>
        </h1>
        <p className="mt-6 flex items-center justify-center gap-4">
          <span className="h-px w-12 bg-(--hw-text)/35" />
          <span className="hw-display text-lg">{weddingDateLabel}</span>
          <span className="h-px w-12 bg-(--hw-text)/35" />
        </p>
        <p className="mx-auto mt-3 max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
          {guest ? `Gửi ${guest.name}` : tagline}
        </p>
        {astrologyBadge && <p className="mt-1 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        <ScrollCue className="mt-5 text-(--hw-muted)" />
      </Reveal>
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const [days, hours, minutes] = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="relative overflow-hidden px-9 py-20">
      <LeafLight />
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
      <LeafLight className="opacity-70" />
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
  art: <Seal motif="wreath" waxClassName="bg-(--hw-accent)" />,
  doorArt: (
    <div className="hw-paper absolute inset-0">
      <LeafLight />
    </div>
  ),
};

function SeoulLookbookTheme(props: WeddingThemeProps) {
  return (
    <InvitationShell
      {...props} reveal="blur"
      sections={SECTIONS}
      seal={SEAL}
      backdrop={<div className="hw-paper pointer-events-none absolute inset-0" />}
    />
  );
}

export default createFamily(SEOUL_LOOKBOOK_PRESETS, () => SeoulLookbookTheme);
