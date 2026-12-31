"use client";

import * as React from "react";
import { ROYAL_CURTAIN_PRESETS } from "../../presets/royal-curtain";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { createFamily, useVariant } from "../../shared/family";
import { FamilyColumns } from "../../shared/FamilyColumns";
import { Flower, getFlowerHabit } from "../../shared/Flower";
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
import type { CurtainVariant } from "../../variant";

/** Song Hỷ Cát Tường: the red and gold card parents expect. Brocade, a gold double joy, painted peonies. */

const HEADING = "hw-display hw-metal text-center text-[clamp(2.1rem,9.8cqw,3.1rem)] leading-[1.35] text-balance";
const GOLD_BUTTON = "hw-gold hw-shine rounded-full px-9 text-sm font-semibold text-neutral-900 shadow-lg";
const CARD =
  "hw-paper relative rounded-2xl bg-(--hw-surface) shadow-[0_18px_36px_-18px_rgb(0_0_0/0.6)] ring-1 ring-(--hw-accent)/35";

/** Brocade over the whole page, in whatever red the couple chose. */
function Backdrop() {
  return <div aria-hidden="true" className="hw-silk pointer-events-none absolute inset-0 opacity-80" />;
}

const FLOWER_SHADOW = "drop-shadow-[0_12px_18px_rgb(0_0_0/0.45)]";

/** Flowers in the two bottom corners. A branch comes in from the sides instead. */
function CornerFlowers() {
  const { flower } = useVariant<CurtainVariant>();
  if (getFlowerHabit(flower) === "branch") {
    return (
      <>
        <Flower name={flower} className={`-bottom-[6%] -left-[47%] w-[76%] rotate-180 ${FLOWER_SHADOW}`} />
        <Flower name={flower} className={`-right-[40%] bottom-[41%] w-[72%] ${FLOWER_SHADOW}`} />
      </>
    );
  }
  return (
    <>
      <Flower name={flower} className={`-bottom-[7%] -left-[30%] w-[66%] rotate-6 ${FLOWER_SHADOW}`} />
      <Flower name={flower} isMirrored className={`-right-[32%] -bottom-[8%] w-[62%] -rotate-3 ${FLOWER_SHADOW}`} />
    </>
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden pb-9 text-center">
      {coverImageUrl ? (
        <div className="relative h-[calc(var(--hw-screen)*0.53)]">
          {/* The photo hangs like a silk banner with a gold hem */}
          <div className="hw-gold absolute inset-0 [clip-path:ellipse(92%_100%_at_50%_0)]" />
          <div className="absolute inset-x-0 top-0 bottom-1.5 [clip-path:ellipse(92%_100%_at_50%_0)]">
            <CoverPhoto className="hw-breathe h-full w-full object-[50%_18%]" />
          </div>
          <div className="absolute -bottom-14 left-1/2 h-28 w-28 -translate-x-1/2">
            <Seal motif="joy" waxClassName="hw-gold" />
          </div>
        </div>
      ) : (
        <div className="mx-auto mt-[calc(var(--hw-screen)*0.14)] h-52 w-52">
          <Seal motif="joy" waxClassName="hw-gold" />
        </div>
      )}
      <CornerFlowers />

      <Reveal isFirstScreen className="relative px-6 pt-16">
        <p className="mx-auto max-w-[34ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
          {guest ? `Kính mời ${guest.name}` : tagline}
        </p>
        <h1 className="hw-display hw-metal mt-2 text-[calc(clamp(2.6rem,12.6cqw,4.2rem)*var(--hw-fit))] leading-[1.25]">
          <span className="block">{groomName}</span>
          <span className="-my-2 block text-[0.5em]">&amp;</span>
          <span className="block">{brideName}</span>
        </h1>
        <DateLine className="mx-auto mt-4 max-w-[17rem]" />
        {astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </Reveal>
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
              <CardFrame />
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
      <CardFrame />
      <DoubleJoy className="mx-auto h-20 text-(--hw-accent)" />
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
            <span className="mt-8 h-20 w-20">
              <Seal motif="joy" waxClassName="hw-gold" />
            </span>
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
  art: <Seal motif="joy" waxClassName="hw-gold" />,
  doorArt: (
    <div className="hw-silk absolute inset-0">
      <CardFrame />
    </div>
  ),
};

function RoyalCurtainTheme(props: WeddingThemeProps) {
  return <InvitationShell {...props} reveal="tilt" sections={SECTIONS} seal={SEAL} backdrop={<Backdrop />} />;
}

export default createFamily(ROYAL_CURTAIN_PRESETS, () => RoyalCurtainTheme);
