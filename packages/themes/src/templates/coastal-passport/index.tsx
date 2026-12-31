"use client";

import * as React from "react";
import { MapPin, Plane, PlaneTakeoff } from "lucide-react";
import { COASTAL_PASSPORT_PRESETS } from "../../presets/coastal-passport";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { createFamily, useVariant } from "../../shared/family";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { Reveal, useMotionLevel } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { Seal } from "../../shared/Seal";
import { StarField } from "../../shared/StarField";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";
import type { PassportVariant } from "../../variant";

/** Chuyến Bay Hạnh Phúc: a trip for two. Boarding passes, an airport board, visa stamps, postcards. */

const HEADING = "hw-display text-[clamp(1.9rem,8.8cqw,2.9rem)] leading-[1.22] text-balance";
const CODE = "font-mono tabular-nums";
const TEAR_MS = 550;

/** HW and the wedding day: a wedding on 21/11 flies as HW2111. */
function useFlight() {
  const { weddingDateIso } = useInvitation().data.heroData;
  const date = getVietnamDateParts(weddingDateIso);
  return { date, code: date ? `TH${date.day}${date.month}` : "TH2026" };
}

function Field({ label, value, className = "" }: { label: string; value?: string; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="text-xs text-(--hw-muted)">{label}</p>
      <p className="mt-0.5 text-sm leading-snug font-semibold">{value}</p>
    </div>
  );
}

/** The tear line between a ticket and its stub, with a notch at each end. */
function Perforation({ notchClassName = "bg-(--hw-bg)" }: { notchClassName?: string }) {
  return (
    <span aria-hidden="true" className="relative block h-0">
      <span className="absolute inset-x-5 border-t-2 border-dashed border-(--hw-text)/30" />
      <span className={`absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full ${notchClassName}`} />
      <span className={`absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full ${notchClassName}`} />
    </span>
  );
}

function Barcode({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block h-14 text-(--hw-text) [background:repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_5px,currentColor_5px_6px,transparent_6px_9px,currentColor_9px_13px,transparent_13px_15px)] ${className}`}
    />
  );
}

/** An immigration stamp, pressed a little crooked. Its ids are fixed because every stamp is the same circle. */
function VisaStamp({
  top,
  center,
  bottom,
  className = "",
}: {
  top: string;
  center: string;
  bottom: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      className={`text-(--hw-accent) opacity-85 ${className}`}
    >
      <circle cx="60" cy="60" r="56" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="38" strokeWidth="1.2" />
      <path id="hw-visa-top" d="M14.5 60a45.5 45.5 0 0 1 91 0" stroke="none" />
      <path id="hw-visa-bottom" d="M10.5 60a49.5 49.5 0 0 0 99 0" stroke="none" />
      <g fill="currentColor" stroke="none" textAnchor="middle" fontWeight="700">
        <text fontSize="10" letterSpacing="1">
          <textPath href="#hw-visa-top" startOffset="50%">
            {top}
          </textPath>
        </text>
        <text fontSize="10" letterSpacing="1">
          <textPath href="#hw-visa-bottom" startOffset="50%">
            {bottom}
          </textPath>
        </text>
        <text x="60" y="65" fontSize="15">
          {center}
        </text>
      </g>
    </svg>
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;
  const { date, code } = useFlight();

  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-center px-4 pt-6 pb-24">
      <Reveal className="relative overflow-hidden rounded-3xl bg-(--hw-surface) shadow-2xl">
        <div className="relative">
          {coverImageUrl ? (
            <img
              src={coverImageUrl}
              alt={`${groomName} và ${brideName}`}
              fetchPriority="high"
              className="aspect-[1/1.02] w-full object-cover object-[50%_60%]"
            />
          ) : (
            // No photo yet: the sun going down over the sea
            <div className="relative aspect-[4/3] overflow-hidden bg-linear-to-b from-(--hw-bg) to-(--hw-accent)">
              <span className="absolute top-1/2 left-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/4 rounded-full bg-(--hw-surface)" />
              <span className="absolute inset-x-0 bottom-0 h-1/3 bg-(--hw-primary)" />
            </div>
          )}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-(--hw-primary) py-3 pr-16 pl-5 text-(--hw-on-primary)">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <PlaneTakeoff className="h-4 w-4" /> Thẻ lên tàu bay
            </span>
            <span className={`text-sm font-semibold ${CODE}`}>{code}</span>
          </div>
        </div>

        <div className="relative px-5 pt-5 pb-5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div>
              <p className={`text-4xl leading-none font-bold text-(--hw-primary) ${CODE}`}>ANH</p>
              <p className="mt-1.5 text-sm">Nhà Trai</p>
            </div>
            <span aria-hidden="true" className="flex items-center gap-1 text-(--hw-accent)">
              <span className="w-6 border-t-2 border-dotted border-current" />
              <Plane className="h-6 w-6 rotate-45 fill-current" strokeWidth={0} />
              <span className="w-6 border-t-2 border-dotted border-current" />
            </span>
            <div className="text-right">
              <p className={`text-4xl leading-none font-bold text-(--hw-primary) ${CODE}`}>EM</p>
              <p className="mt-1.5 text-sm">Nhà Gái</p>
            </div>
          </div>
          <h1 className="hw-display mt-4 text-[calc(clamp(1.8rem,8.6cqw,2.9rem)*var(--hw-fit))] leading-[1.2]">
            <span className="inline-block">{groomName}</span>
            <span className="mx-2 inline-block text-(--hw-accent)">&amp;</span>
            <span className="inline-block">{brideName}</span>
          </h1>
        </div>

        <Perforation />
        <div className="px-5 pt-5 pb-6">
          <div className="grid grid-cols-3 gap-x-3 gap-y-3">
            <Field label="Hành khách" value={guest?.name ?? "Quý khách"} className="col-span-2" />
            <Field label="Hạng ghế" value="Khách quý" />
            <Field label="Ngày bay" value={weddingDateLabel} className="col-span-2" />
            <Field label="Cất cánh" value={date?.time} />
          </div>
          <div className="mt-4 flex items-center gap-5">
            <Barcode className="min-w-0 flex-1" />
            <VisaStamp
              top="CỬA KHẨU HẠNH PHÚC"
              center={date ? `${date.day}.${date.month}.${date.year.slice(2)}` : "OK"}
              bottom="ĐÃ DUYỆT"
              className="-my-3 h-24 w-24 shrink-0 rotate-12"
            />
          </div>
        </div>
      </Reveal>
      <p className="mx-auto mt-5 max-w-[34ch] text-center text-sm leading-relaxed text-(--hw-muted)">
        {tagline}
        {astrologyBadge && <span className="mt-1 block text-xs">{astrologyBadge}</span>}
      </p>
    </section>
  );
}

/** One tile of a split-flap board. */
function Flap({ digit }: { digit: string }) {
  return (
    <span className="relative flex h-14 w-9 items-center justify-center overflow-hidden rounded-md bg-black/35 [perspective:200px]">
      <span key={digit} suppressHydrationWarning className={`hw-flap text-3xl font-bold ${CODE}`}>
        {digit}
      </span>
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-black/50" />
    </span>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const { code } = useFlight();
  const units = useCountdown(data.heroData.weddingDateIso).slice(0, 3);
  return (
    <section className="px-4 py-12">
      <div className="rounded-3xl bg-(--hw-primary) px-5 py-6 text-(--hw-on-primary) shadow-xl">
        <div className="flex items-center justify-between border-b border-current/25 pb-3 text-sm">
          <span>Chuyến {code}</span>
          <span className="flex items-center gap-2">
            <span className="hw-twinkle h-2 w-2 rounded-full bg-current" /> Đúng giờ
          </span>
        </div>
        <div className="mt-5 flex justify-between">
          {units.map((unit) => (
            <div key={unit.label} className="text-center">
              <span className="flex gap-1">
                {String(unit.value)
                  .padStart(2, "0")
                  .split("")
                  .map((digit, position) => (
                    <Flap key={position} digit={digit} />
                  ))}
              </span>
              <span className="mt-2 block text-sm">{unit.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 rounded-3xl bg-(--hw-surface) px-5 py-7 shadow-xl">
        <WeddingCalendar titleClassName="hw-display text-left text-2xl" />
      </div>
    </section>
  );
}

function LoveStory() {
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="px-5 py-14">
      <h2 className={HEADING}>Những chặng đã qua</h2>
      <div className="relative mt-9 space-y-12 pl-9">
        <span
          aria-hidden="true"
          className="absolute inset-y-2 left-3 border-l-2 border-dotted border-(--hw-accent)"
        />
        {data.loveStory.map((chapter, index) => (
          <Reveal key={chapter.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute top-0 -left-9 flex h-7 w-7 items-center justify-center rounded-full bg-(--hw-accent) text-(--hw-surface)"
            >
              <MapPin className="h-4 w-4" />
            </span>
            <article>
              <p className="text-sm text-(--hw-accent)">{chapter.dateLabel}</p>
              <h3 className="hw-display mt-1 text-2xl leading-snug">{chapter.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
              {chapter.imageUrl && (
                <div
                  className={`hw-stamp mt-5 bg-(--hw-surface) p-3.5 ${index % 2 === 0 ? "rotate-1" : "-rotate-1"}`}
                >
                  <img
                    src={chapter.imageUrl}
                    alt={chapter.title}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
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
    <section className="px-4 py-14">
      <h2 className={`px-1 ${HEADING}`}>Lịch trình</h2>
      <SideFilter
        filter={filter}
        className="mt-5 flex flex-wrap gap-2 px-1"
        tabClassName="rounded-full border px-4"
        activeClassName="border-(--hw-primary) bg-(--hw-primary) text-(--hw-on-primary)"
        idleClassName="border-(--hw-text)/25"
      />
      <div className="mt-6 space-y-6">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} className="relative overflow-hidden rounded-3xl bg-(--hw-surface) shadow-xl">
              <div className="px-5 pt-6 pb-5">
                <h3 className="hw-display max-w-[75%] text-2xl leading-snug text-balance">{event.title}</h3>
                <p className="mt-4 font-semibold">{event.venueName}</p>
                <p className="text-sm leading-relaxed text-(--hw-muted)">{event.address}</p>
                <VisaStamp
                  top={event.side === "GROOM" ? "NHÀ TRAI" : "NHÀ GÁI"}
                  center={date?.time ?? ""}
                  bottom="CHÀO ĐÓN"
                  className="absolute top-3 right-3 h-20 w-20 -rotate-12"
                />
              </div>
              <Perforation />
              <div className="px-5 pt-5 pb-5">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Giờ đón khách" value={event.timeLabel} />
                  <Field label="Âm lịch" value={event.lunarDateLabel} />
                </div>
                <EventActions
                  event={event}
                  index={index}
                  className="mt-4 flex flex-wrap gap-2"
                  linkClassName="rounded-full border border-(--hw-primary)/40 px-4"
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
    <section className="py-14">
      <h2 className={`px-5 ${HEADING}`}>Tem và bưu thiếp</h2>
      <div className="mt-8 grid grid-cols-2 items-start gap-3 px-4">
        {data.gallery.map((image, index) => {
          const isWide = image.aspectRatio === "landscape";
          return (
            <Reveal key={image.id} className={isWide ? "col-span-2" : ""}>
              <figure className="hw-stamp bg-(--hw-surface) p-3.5">
                <PhotoButton image={image} index={index} isLarge={isWide} className="w-full" />
                {image.caption && (
                  <figcaption className="pt-2.5 pb-1 text-xs leading-snug text-(--hw-muted)">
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

/** The guest checks in by tearing the stub off the ticket. */
function Rsvp() {
  const { guest, openRsvp } = useInvitation();
  const { code, date } = useFlight();
  const motionLevel = useMotionLevel();
  const [isTorn, setIsTorn] = React.useState(false);

  React.useEffect(() => {
    if (!isTorn) return;
    const timer = setTimeout(
      () => {
        openRsvp();
        setIsTorn(false);
      },
      motionLevel === "none" ? 0 : TEAR_MS,
    );
    return () => clearTimeout(timer);
  }, [isTorn, motionLevel, openRsvp]);

  return (
    <section className="px-4 py-14">
      <h2 className={`px-1 ${HEADING}`}>Mời bạn làm thủ tục</h2>
      <p className="mt-3 max-w-[36ch] px-1 text-sm leading-relaxed text-(--hw-muted)">
        Xé cuống vé để báo bạn có đi cùng chuyến này không.
      </p>
      <div className="mt-6 drop-shadow-xl">
        <div className="rounded-t-3xl bg-(--hw-surface) px-5 pt-6 pb-6">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Hành khách" value={guest?.name ?? "Quý khách"} className="col-span-2" />
            <Field label="Chuyến" value={code} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsTorn(true)}
          disabled={isTorn}
          className={`relative block w-full origin-top-left rounded-b-3xl bg-(--hw-accent) px-5 pt-6 pb-6 text-left text-(--hw-surface) transition-transform duration-500 ease-in ${
            isTorn ? "translate-x-6 translate-y-16 rotate-12" : ""
          }`}
        >
          <span aria-hidden="true" className="absolute inset-x-5 top-0 border-t-2 border-dashed border-current/70" />
          <span aria-hidden="true" className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full bg-(--hw-bg)" />
          <span aria-hidden="true" className="absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full bg-(--hw-bg)" />
          <span className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-lg font-semibold">Xác nhận tham dự</span>
              <span className="block text-sm">
                Chạm để xé vé{date && `, bay ngày ${date.day}/${date.month}`}
              </span>
            </span>
            <PlaneTakeoff className="h-8 w-8 shrink-0" />
          </span>
        </button>
      </div>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-4 py-14">
      <h2 className={`px-1 ${HEADING}`}>Gửi bưu thiếp cho hai bạn</h2>
      <div className="relative mt-6 rounded-xl bg-(--hw-surface) p-5 shadow-xl">
        <span
          aria-hidden="true"
          className="hw-stamp absolute top-4 right-4 flex h-14 w-12 items-center justify-center bg-(--hw-accent) text-(--hw-surface)"
        >
          <Plane className="h-5 w-5" />
        </span>
        <p className="text-sm text-(--hw-muted)">Người nhận: cô dâu, chú rể</p>
        <GuestbookForm
          book={book}
          className="mt-8 space-y-3"
          fieldClassName="border-b border-(--hw-text)/30 py-2.5"
          buttonClassName="rounded-full bg-(--hw-primary) px-7 text-(--hw-on-primary)"
        />
      </div>
      <div className="mt-6 space-y-3">
        {book.wishes.map((wish) => (
          <blockquote key={wish.id} className="rounded-xl bg-(--hw-surface) px-5 py-4 shadow-md">
            <p className="text-[0.95rem] leading-relaxed">{wish.message}</p>
            <footer className="mt-2 text-sm text-(--hw-accent)">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

/** A luggage tag. */
function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="px-5 pt-4 pb-20">
      <button
        type="button"
        onClick={openGift}
        className="relative mx-auto flex w-full max-w-sm -rotate-2 items-center gap-5 rounded-r-2xl rounded-l-[3rem] bg-(--hw-primary) py-6 pr-6 pl-6 text-left text-(--hw-on-primary) shadow-xl"
      >
        <span aria-hidden="true" className="h-7 w-7 shrink-0 rounded-full border-4 border-current/60 bg-(--hw-bg)" />
        <span>
          <span className="hw-display block text-2xl leading-snug">Hành lý ký gửi</span>
          <span className="block text-sm opacity-85">Gửi quà mừng cưới qua mã QR</span>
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
  art: <Seal motif="ampersand" waxClassName="bg-(--hw-accent)" />,
  doorArt: (
    <div className="absolute inset-4 rounded-3xl border-2 border-dashed border-(--hw-primary)/30" />
  ),
};

/** What the plane flies through. */
const SKIES: Record<PassportVariant["sky"], React.ReactNode> = {
  day: null,
  dusk: (
    <div className="pointer-events-none fixed inset-0 bg-linear-to-b from-[#F7C9B4] via-[#FBE3D2] to-[#F6D3DB]" />
  ),
  night: <StarField className="fixed inset-0 h-full w-full opacity-80" />,
};

function CoastalPassportTheme(props: WeddingThemeProps) {
  const { sky } = useVariant<PassportVariant>();
  return <InvitationShell {...props} reveal="swing" sections={SECTIONS} seal={SEAL} backdrop={SKIES[sky]} />;
}

export default createFamily(COASTAL_PASSPORT_PRESETS, () => CoastalPassportTheme);
