"use client";

import * as React from "react";
import { Maximize2 } from "lucide-react";
import { QUIET_LUXURY_PRESETS } from "../../presets/quiet-luxury";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { createFamily } from "../../shared/family";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { CoverPhoto, ScrollCue } from "../../shared/kit";
import { Reveal, useMotionLevel } from "../../shared/motion";
import { EventActions, GuestbookForm, SideFilter, useCeremonies } from "../../shared/parts";
import { Seal } from "../../shared/Seal";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";

/** Dạ Tiệc Đen: a black-tie evening. One photo coming up like a film poster, thin champagne lettering on smoke. */

const HEADING =
  "hw-display hw-metal text-[clamp(2rem,9.2cqw,3.2rem)] leading-[1.25] font-extralight text-balance";
/** Two hairlines and air: nothing here sits in a box. */
const LINED = "border-t border-(--hw-accent)/30";

/** A black-and-white photo; its real colors spread from where the guest taps. */
function RevealPhoto({
  src,
  alt,
  className = "",
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const motionLevel = useMotionLevel();
  const [origin, setOrigin] = React.useState("50% 50%");
  const [isColored, setIsColored] = React.useState(false);

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    // A click made with the keyboard has no position
    if (event.detail > 0) {
      const x = ((event.clientX - box.left) / box.width) * 100;
      const y = ((event.clientY - box.top) / box.height) * 100;
      setOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
    }
    setIsColored((prev) => !prev);
  }

  const imageProps = {
    src,
    loading: "lazy" as const,
    className: "absolute inset-0 h-full w-full object-cover",
  };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isColored}
        aria-label={isColored ? `${alt}: về lại ảnh đen trắng` : `${alt}: xem ảnh màu`}
        className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--hw-accent)"
      >
        <span className="absolute inset-0 contrast-110 grayscale">
          <img {...imageProps} alt={alt} />
        </span>
        <span
          data-colored={isColored}
          style={{
            clipPath: `circle(${isColored ? "150%" : "0%"} at ${origin})`,
            transition: motionLevel === "none" ? undefined : "clip-path 1.1s cubic-bezier(.4,0,.2,1)",
          }}
          className="absolute inset-0"
        >
          <img {...imageProps} alt="" />
        </span>
      </button>
      {children}
    </div>
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-end overflow-hidden">
      {coverImageUrl ? (
        <div className="absolute inset-x-0 top-0 h-[82%] overflow-hidden">
          <CoverPhoto className="hw-soft-sides hw-develop h-full w-full object-[50%_22%]" />
        </div>
      ) : (
        <div className="hw-glow absolute inset-0" />
      )}
      {/* Smoke rising from the foot of the poster: no box, no edge */}
      <div className="absolute inset-x-0 bottom-0 h-[max(66%,28rem)] bg-linear-to-t from-(--hw-bg) from-30% via-(--hw-bg)/80 via-62% to-transparent" />

      <Reveal isFirstScreen delay={0.9} className="relative px-7 pb-8 text-center">
        {guest && <p className="mb-4 text-sm">Kính mời {guest.name}</p>}
        <h1 className="hw-display hw-metal text-[calc(clamp(2.7rem,13cqw,4.5rem)*var(--hw-fit))] leading-[1.12] font-extralight">
          <span className="block">{groomName}</span>
          <span className="block text-[0.45em] italic">&amp;</span>
          <span className="block">{brideName}</span>
        </h1>
        <p className="hw-display mt-5 text-xl font-light">{weddingDateLabel}</p>
        <p className="mx-auto mt-2 max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">{tagline}</p>
        {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        <ScrollCue className="mt-6 text-(--hw-accent)" />
      </Reveal>
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const units = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="relative px-4 py-16">
      <div className="mx-auto max-w-sm px-3">
        <div className="grid grid-cols-4 text-center">
          {units.map((unit) => (
            <p key={unit.label}>
              {/* The server and the browser render at different seconds */}
              <span
                suppressHydrationWarning
                className="hw-display hw-metal block text-4xl leading-tight font-extralight"
              >
                {String(unit.value).padStart(2, "0")}
              </span>
              <span className="mt-2 block text-xs text-(--hw-muted)">{unit.label}</span>
            </p>
          ))}
        </div>
        <WeddingCalendar
          className="mt-12"
          titleClassName="hw-display hw-metal text-center text-2xl"
          markerClassName="text-(--hw-accent)"
          markedDayClassName="text-(--hw-bg)"
        />
      </div>
    </section>
  );
}

function LoveStory() {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="relative py-14">
      <h2 className={`px-7 text-center ${HEADING}`}>Trước đêm nay</h2>
      <div className="mt-9 space-y-12">
        {data.loveStory.map((chapter) => (
          <Reveal key={chapter.id}>
            <article>
              {chapter.imageUrl && (
                <img
                  src={chapter.imageUrl}
                  alt={chapter.title}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover [mask-image:linear-gradient(#000_62%,transparent)]"
                />
              )}
              <div
                className={`relative px-9 text-center ${chapter.imageUrl ? "-mt-20" : ""}`}
              >
                <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
                <h3 className="hw-display mt-1 text-2xl leading-snug">{chapter.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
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
    <section className="relative px-4 py-14">
      <h2 className={`px-3 text-center ${HEADING}`}>Chương trình buổi tiệc</h2>
      <SideFilter
        filter={filter}
        className="mx-auto mt-6 grid max-w-sm grid-cols-3 rounded-full border border-(--hw-text)/15 p-1"
        tabClassName="rounded-full px-2"
        activeClassName="bg-(--hw-accent) font-medium text-(--hw-bg)"
        idleClassName="text-(--hw-muted)"
      />
      <div className="mt-7 space-y-5">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className={`px-3 pt-10 pb-6 ${LINED}`}>
              <div className="flex items-center gap-5">
                <p className="hw-display hw-metal text-7xl leading-none font-extralight">{date?.day}</p>
                <p className="border-l border-(--hw-text)/20 pl-5 text-sm leading-relaxed">
                  {date?.weekday}
                  <br />
                  Tháng {date?.month}, {date?.year}
                </p>
              </div>
              <h3 className="hw-display mt-5 text-2xl leading-snug text-balance">{event.title}</h3>
              <p className="mt-1 text-sm text-(--hw-accent)">{event.timeLabel}</p>
              {event.lunarDateLabel && (
                <p className="text-sm text-(--hw-muted)">Nhằm ngày {event.lunarDateLabel}</p>
              )}
              <p className="mt-4 text-sm font-medium">{event.venueName}</p>
              <p className="text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
              <EventActions
                event={event}
                index={index}
                className="mt-4 flex flex-wrap gap-2"
                linkClassName="rounded-full border border-(--hw-accent)/45 px-4 text-(--hw-accent)"
              />
            </Reveal>
          );
        })}
      </div>
      <DressCode className={`mt-5 px-3 pt-12 ${LINED}`} titleClassName="hw-display hw-metal text-2xl" />
    </section>
  );
}

function Gallery() {
  const { data, openPhoto } = useInvitation();
  if (data.gallery.length === 0) return null;
  return (
    <section className="relative py-14">
      <h2 className={`px-7 text-center ${HEADING}`}>Chạm để đánh thức màu</h2>
      <div className="mt-8 grid grid-cols-2 gap-1">
        {data.gallery.map((image, index) => {
          const isWide = image.aspectRatio === "landscape" || index % 5 === 0;
          return (
            <RevealPhoto
              key={image.id}
              src={isWide ? image.url : (image.thumbUrl ?? image.url)}
              alt={image.caption || `Ảnh cưới ${index + 1}`}
              className={isWide ? "col-span-2 aspect-[4/3]" : "aspect-[3/4]"}
            >
              <button
                type="button"
                onClick={() => openPhoto(index)}
                aria-label={`Phóng to ảnh ${index + 1}`}
                className="absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </RevealPhoto>
          );
        })}
      </div>
    </section>
  );
}

function Rsvp() {
  const { openRsvp } = useInvitation();
  return (
    <section className="relative px-7 py-20 text-center">
      <h2 className={HEADING}>Ghế của bạn đã có tên</h2>
      <p className="mx-auto mt-3 max-w-[34ch] text-sm leading-relaxed text-(--hw-muted)">
        Hãy cho chúng tôi biết bạn sẽ đến, để bàn tiệc hôm đó không thiếu ai.
      </p>
      <button
        type="button"
        onClick={openRsvp}
        className="mt-8 min-h-13 rounded-full bg-(--hw-accent) px-10 text-sm font-semibold text-(--hw-bg)"
      >
        Xác nhận tham dự
      </button>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="relative px-4 py-14">
      <h2 className={`px-3 text-center ${HEADING}`}>Nâng ly chúc mừng</h2>
      <GuestbookForm
        book={book}
        className="mt-7 space-y-3 px-3 text-center"
        fieldClassName="border-b border-(--hw-text)/25 py-3"
        buttonClassName="rounded-full border border-(--hw-accent) px-8 text-(--hw-accent)"
      />
      <div className="mt-12">
        {book.wishes.map((wish) => (
          <blockquote key={wish.id} className={`px-3 py-7 text-center ${LINED}`}>
            <p className="text-[0.95rem] leading-relaxed">{wish.message}</p>
            <footer className="mt-2 text-sm text-(--hw-accent)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="relative px-7 pt-6 pb-20">
      {/* A metal card, like the ones banks give their best customers */}
      <button
        type="button"
        onClick={openGift}
        className="relative mx-auto flex aspect-[1.586] w-full max-w-xs flex-col justify-between overflow-hidden rounded-2xl border border-(--hw-accent)/40 bg-linear-to-br from-(--hw-surface) to-(--hw-bg) p-6 text-left shadow-2xl"
      >
        <span className="hw-gold h-8 w-11 rounded-md" />
        <span>
          <span className="hw-display hw-metal block text-2xl">Mừng cưới</span>
          <span className="block text-sm text-(--hw-muted)">Chạm để xem mã QR</span>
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
  art: <Seal motif="ampersand" waxClassName="hw-gold" />,
  doorArt: <div className="hw-paper hw-glow absolute inset-0" />,
};

function QuietLuxuryTheme(props: WeddingThemeProps) {
  return <InvitationShell {...props} reveal="blur" sections={SECTIONS} seal={SEAL} />;
}

export default createFamily(QUIET_LUXURY_PRESETS, () => QuietLuxuryTheme);
