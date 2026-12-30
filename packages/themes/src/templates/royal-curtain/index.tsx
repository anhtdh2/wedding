"use client";

import * as React from "react";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { FamilyColumns } from "../../shared/FamilyColumns";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { Reveal } from "../../shared/motion";
import { DoubleJoy, FretFrame } from "../../shared/ornaments";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";

/** Song Hỷ Cát Tường: the red and gold card parents expect. Two families, lanterns, everything in pairs. */

const HEADING = "hw-display hw-metal text-center text-[clamp(2.1rem,9.8cqw,3.1rem)] leading-[1.35] text-balance";
const GOLD_BUTTON = "hw-gold hw-shine rounded-full px-9 text-sm font-semibold text-stone-900 shadow-lg";
const CARD = "relative rounded-lg border border-(--hw-accent)/60 bg-(--hw-surface)";

/** Rows of auspicious clouds, faint behind the whole page. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 text-(--hw-accent) opacity-[0.09]">
      <svg className="h-full w-full">
        <pattern id="hw-royal-clouds" width="72" height="36" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.5">
            {[36, 27, 18, 9].map((radius) => (
              <React.Fragment key={radius}>
                <circle cx="36" cy="36" r={radius} />
                <circle cx="0" cy="18" r={radius} />
                <circle cx="72" cy="18" r={radius} />
              </React.Fragment>
            ))}
          </g>
        </pattern>
        <rect width="100%" height="100%" fill="url(#hw-royal-clouds)" />
      </svg>
    </div>
  );
}

function Lantern({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 130"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={`text-(--hw-accent) ${className}`}
    >
      <path d="M30 0V22M22 22H38V28H22ZM22 74H38V80H22Z" />
      <ellipse cx="30" cy="51" rx="26" ry="23" className="fill-(--hw-primary)" />
      <ellipse cx="30" cy="51" rx="13" ry="23" />
      <path d="M30 28V74M30 80V92M25 92H35L33 124M30 92V128M25 92L27 124" />
    </svg>
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col items-center px-8 pt-14 pb-12 text-center">
      <FretFrame />
      <Lantern className="absolute top-3 left-7 h-32 w-auto" />
      <Lantern className="absolute top-3 right-7 h-32 w-auto" />

      <DoubleJoy className="h-20 w-auto text-(--hw-accent) drop-shadow-lg" />
      <p className="mt-4 text-sm leading-relaxed text-(--hw-muted)">Trân trọng báo tin</p>
      <h1 className="hw-display hw-metal mt-1 px-2 text-[clamp(2.7rem,13cqw,4.25rem)] leading-[1.3]">
        <span className="block">{groomName}</span>
        <span className="block text-[0.5em] leading-none">&amp;</span>
        <span className="block">{brideName}</span>
      </h1>
      <p className="mt-2 text-lg font-medium tabular-nums">{weddingDateLabel}</p>

      {coverImageUrl && (
        <Reveal className="hw-gold mt-6 w-[78%] max-w-[320px] rounded-t-full rounded-b-lg p-1 shadow-2xl">
          <img
            src={coverImageUrl}
            alt={`${groomName} và ${brideName}`}
            fetchPriority="high"
            className="aspect-[3/4] w-full rounded-t-full rounded-b-md border-4 border-(--hw-bg) object-cover"
          />
        </Reveal>
      )}

      <div className="mt-6">
        {guest && (
          <p className="text-base">
            Kính mời <strong className="font-semibold">{guest.name}</strong>
          </p>
        )}
        <p className="mx-auto mt-1 max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">{tagline}</p>
        {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </div>
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const units = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="relative px-6 py-14">
      <div className="mx-auto grid max-w-md grid-cols-4 gap-3 text-center">
        {units.map((unit) => (
          <p key={unit.label} className={`px-1 py-4 ${CARD}`}>
            {/* The server and the browser render at different seconds */}
            <span
              suppressHydrationWarning
              className="block text-3xl leading-none font-semibold text-(--hw-accent) tabular-nums"
            >
              {unit.value}
            </span>
            <span className="mt-2 block text-sm">{unit.label}</span>
          </p>
        ))}
      </div>
      <div className={`mx-auto mt-6 max-w-md px-5 py-7 ${CARD}`}>
        <WeddingCalendar
          titleClassName="hw-display hw-metal text-center text-3xl"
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
    <section className="relative px-6 py-14">
      <h2 className={HEADING}>Nên duyên</h2>
      <div className="mt-8 space-y-6">
        {data.loveStory.map((chapter) => (
          <Reveal key={chapter.id} className={`overflow-hidden text-center ${CARD}`}>
            <article>
              {chapter.imageUrl && (
                <img
                  src={chapter.imageUrl}
                  alt={chapter.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full border-b border-(--hw-accent)/60 object-cover object-[50%_30%]"
                />
              )}
              <div className="px-6 py-7">
                <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
                <h3 className="mt-1 text-lg font-semibold">{chapter.title}</h3>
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
  const { data, guest } = useInvitation();
  const { events, filter } = useCeremonies();
  return (
    <section className="relative px-5 py-14">
      <h2 className={HEADING}>Hai họ kính mời</h2>
      <FamilyColumns
        className={`mt-6 px-3 py-7 ${CARD}`}
        labelClassName="text-base font-semibold text-(--hw-accent)"
      />
      <p className="mx-auto mt-6 max-w-[36ch] text-center text-sm leading-relaxed text-(--hw-muted)">
        Trân trọng kính mời {guest?.name ?? "quý khách"} tới dự lễ cưới của{" "}
        {data.heroData.groomName} và {data.heroData.brideName}.
      </p>
      <SideFilter
        filter={filter}
        className="mx-auto mt-6 grid max-w-sm grid-cols-3 rounded-full border border-(--hw-accent)/60 p-1"
        tabClassName="rounded-full px-2"
        activeClassName="bg-(--hw-accent) font-semibold text-(--hw-bg)"
        idleClassName=""
      />
      <div className="mt-6 space-y-6">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className={`px-9 py-14 text-center ${CARD}`}>
              <FretFrame />
              <h3 className="hw-display hw-metal text-3xl leading-[1.35] text-balance">{event.title}</h3>
              {/* The date block of a printed Vietnamese card: weekday | day | month */}
              {date && (
                <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center">
                  <p className="border-y border-(--hw-accent)/70 py-2 text-sm">{date.weekday}</p>
                  <p className="px-4 text-6xl leading-none font-semibold text-(--hw-accent) tabular-nums">
                    {date.day}
                  </p>
                  <p className="border-y border-(--hw-accent)/70 py-2 text-sm">Tháng {date.month}</p>
                </div>
              )}
              <p className="mt-4 text-sm font-medium">{event.timeLabel}</p>
              {event.lunarDateLabel && (
                <p className="text-sm text-(--hw-muted)">Nhằm ngày {event.lunarDateLabel}</p>
              )}
              <p className="mt-5 font-semibold">{event.venueName}</p>
              <p className="mt-1 text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
              <EventActions
                event={event}
                index={index}
                className="mt-5 flex flex-wrap justify-center gap-2"
                linkClassName="rounded-full border border-(--hw-accent)/70 px-4 text-(--hw-accent)"
              />
            </Reveal>
          );
        })}
      </div>
      <DressCode className="mt-14" titleClassName="hw-display hw-metal text-3xl leading-[1.35]" />
    </section>
  );
}

function Gallery() {
  const { data } = useInvitation();
  if (data.gallery.length === 0) return null;
  const hasOddCount = data.gallery.length % 2 === 1;
  return (
    <section className="relative px-5 py-14">
      <h2 className={HEADING}>Ảnh ngày vui</h2>
      <div className="mt-7 grid grid-cols-2 items-center gap-3">
        {data.gallery.map((image, index) => {
          // The first photo spans both columns when that keeps the rows even
          const isWide = hasOddCount && index === 0;
          return (
            <Reveal key={image.id} className={isWide ? "col-span-2" : ""}>
              <figure className="hw-gold rounded-lg p-[3px]">
                <PhotoButton
                  image={image}
                  index={index}
                  isLarge={isWide}
                  className="w-full rounded-md"
                />
              </figure>
              {image.caption && (
                <p className="pt-2 text-center text-xs text-(--hw-muted)">{image.caption}</p>
              )}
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
    <section className="relative px-9 py-20 text-center">
      <FretFrame />
      <DoubleJoy className="mx-auto h-14 w-auto text-(--hw-accent)" />
      <h2 className={`mt-5 ${HEADING}`}>Kính mong quý khách tới dự</h2>
      <p className="mx-auto mt-3 max-w-[34ch] text-sm leading-relaxed text-(--hw-muted)">
        Sự có mặt của quý khách là niềm vui lớn của hai gia đình. Xin cho biết trước để gia đình tiện
        sắp xếp bàn tiệc.
      </p>
      <button type="button" onClick={openRsvp} className={`mt-7 min-h-12 ${GOLD_BUTTON}`}>
        Xác nhận tham dự
      </button>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="relative px-6 py-14">
      <h2 className={HEADING}>Lời chúc trăm năm</h2>
      <GuestbookForm
        book={book}
        className="mt-6 space-y-3 text-center"
        fieldClassName="rounded-lg border border-(--hw-accent)/60 px-4 py-3"
        buttonClassName={GOLD_BUTTON}
      />
      <div className="mt-8 space-y-3">
        {book.wishes.map((wish) => (
          <blockquote key={wish.id} className={`px-6 py-5 text-center ${CARD}`}>
            <p className="leading-relaxed">{wish.message}</p>
            <footer className="mt-2 text-sm font-semibold text-(--hw-accent)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="relative px-6 pt-4 pb-20 text-center">
      {/* A pair of lucky-money envelopes: happiness never comes alone */}
      <button type="button" onClick={openGift} className="relative mx-auto block h-80 w-60">
        {["-rotate-8 left-2", "rotate-6 right-2"].map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={`absolute top-3 flex h-56 w-36 items-center justify-center overflow-hidden rounded-md border border-(--hw-accent) bg-(--hw-primary) text-(--hw-accent) shadow-2xl ${position}`}
          >
            <span className="absolute inset-x-0 top-0 h-14 rounded-b-[50%] border-b border-(--hw-accent) bg-black/20" />
            <DoubleJoy className="mt-8 h-14 w-auto" />
          </span>
        ))}
        <span className="absolute inset-x-0 bottom-0">
          <span className="hw-display hw-metal block text-3xl leading-tight">Mừng cưới</span>
          <span className="block text-sm">Chạm để xem mã QR</span>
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
    <span className="hw-wax flex h-full w-full items-center justify-center rounded-full bg-(--hw-primary)">
      <DoubleJoy className="h-18 w-auto text-(--hw-accent)" />
    </span>
  ),
  doorArt: <FretFrame />,
};

export function RoyalCurtainTheme(props: WeddingThemeProps) {
  return <InvitationShell {...props} sections={SECTIONS} seal={SEAL} backdrop={<Backdrop />} />;
}
