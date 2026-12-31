"use client";

import * as React from "react";
import { Scissors } from "lucide-react";
import { NEWSPRINT_GAZETTE_PRESETS } from "../../presets/newsprint-gazette";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { createFamily, useVariant } from "../../shared/family";
import { FamilyColumns } from "../../shared/FamilyColumns";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { Reveal } from "../../shared/motion";
import { EventActions, GuestbookForm, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { Seal } from "../../shared/Seal";
import { useCountdown } from "../../shared/use-countdown";
import { useGuestbook } from "../../shared/use-guestbook";
import { WeddingCalendar } from "../../shared/WeddingCalendar";
import type { WeddingThemeProps } from "../../types";
import type { GazetteVariant } from "../../variant";

/** Báo Hỷ Thời Đại: the front page of an old newspaper. Columns, rules, halftone photos, headlines. */

const INK = "border-(--hw-text)";
const HEADLINE = "hw-display text-[clamp(1.8rem,8.4cqw,3rem)] leading-[1.18] font-bold text-balance";
/** Two justified columns with a rule between them. */
const COLUMNS =
  "columns-2 gap-6 text-[0.9rem] leading-relaxed [column-rule:1px_solid_color-mix(in_srgb,var(--hw-text)_35%,transparent)]";
const DROP_CAP =
  "first-letter:float-left first-letter:mt-1 first-letter:mr-1.5 first-letter:text-[3.4rem] first-letter:leading-[0.8] first-letter:font-bold first-letter:[font-family:var(--hw-font-display)]";
const PRESS_PHOTO: Record<GazetteVariant["photo"], string> = {
  gray: "contrast-125 grayscale",
  sepia: "contrast-110 grayscale-[0.55] sepia-[0.62]",
};

function SectionBar({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-y border-(--hw-text) py-1.5 text-center text-sm font-semibold">{children}</p>
  );
}

/** The dots of a cheap printing press, laid over a photo. */
function Halftone() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-25 mix-blend-multiply [background:radial-gradient(circle,#000_28%,transparent_30%)_0_0/3px_3px]"
    />
  );
}

function FrontPage() {
  const { masthead, edition, photo } = useVariant<GazetteVariant>();
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateIso, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;
  const date = getVietnamDateParts(weddingDateIso);

  return (
    <section className="px-5 pt-16 pb-8">
      <header className="text-center">
        <div className="flex justify-between text-[11px]">
          <span>{date ? `${date.weekday}, ${date.day}/${date.month}/${date.year}` : weddingDateLabel}</span>
          <span>Phát hành đúng một số</span>
        </div>
        <p
          className={`hw-display mt-1 border-t leading-[1.12] font-black tracking-tight whitespace-nowrap ${INK} ${
            // Fraunces is a third wider than the other newspaper faces
            data.fonts.display === "Fraunces" ? "text-[clamp(3.2rem,18cqw,7.5rem)]" : "text-[clamp(4rem,23cqw,9.5rem)]"
          }`}
        >
          {masthead}
        </p>
        <p className="border-y-4 border-double border-(--hw-text) py-1.5 text-sm font-semibold">
          {edition} • Báo tin vui của hai gia đình
        </p>
      </header>

      <h1 className="hw-display mt-5 text-center text-[calc(clamp(2.1rem,10cqw,4rem)*var(--hw-fit))] leading-[1.14] font-bold text-balance">
        <span className="inline-block">{groomName}</span> và{" "}
        <span className="inline-block">{brideName}</span> chính thức về chung một nhà
      </h1>

      {coverImageUrl && (
        <figure className="mt-5">
          <div className={`relative border p-1 ${INK}`}>
            <img
              src={coverImageUrl}
              alt={`${groomName} và ${brideName}`}
              fetchPriority="high"
              className={`aspect-[4/3] w-full object-cover object-[50%_35%] ${PRESS_PHOTO[photo]}`}
            />
            <Halftone />
          </div>
          <figcaption className="mt-1.5 text-xs text-(--hw-muted) italic">
            Cô dâu {brideName} và chú rể {groomName}. Ảnh: gia đình cung cấp.
          </figcaption>
        </figure>
      )}

      <div className={`mt-5 ${COLUMNS}`}>
        <p className={DROP_CAP}>
          {guest ? `Gửi ${guest.name}: ` : "Gửi quý độc giả thân mến: "}
          sau nhiều ngày theo dõi, phóng viên bản báo xác nhận hai nhân vật chính đã nhận lời nhau.
        </p>
        <p className="mt-2">
          {tagline}. Hôn lễ diễn ra ngày <strong>{weddingDateLabel}</strong>.
          {astrologyBadge && ` Mục tử vi hôm nay: ${astrologyBadge}.`}
        </p>
      </div>
    </section>
  );
}

function Countdown() {
  const { data } = useInvitation();
  const [days, hours, minutes] = useCountdown(data.heroData.weddingDateIso);
  return (
    <section className="px-5 py-8">
      <div className={`grid border-2 ${INK} @md:grid-cols-[1fr_1.4fr]`}>
        <div className="flex flex-col items-center justify-center bg-(--hw-text) px-4 py-7 text-center text-(--hw-bg)">
          <p className="text-sm font-semibold">Tin giờ chót</p>
          {/* The server and the browser render at different seconds */}
          <p suppressHydrationWarning className="hw-display text-7xl leading-none font-black">
            {days?.value}
          </p>
          <p suppressHydrationWarning className="mt-2 text-sm">
            ngày {hours?.value} giờ {minutes?.value} phút nữa là cưới
          </p>
        </div>
        <div className="p-4">
          <WeddingCalendar
            marker="ring"
            markerClassName="text-(--hw-accent)"
            titleClassName="hw-display text-center text-xl font-bold"
          />
        </div>
      </div>
    </section>
  );
}

function LoveStory() {
  const { photo } = useVariant<GazetteVariant>();
  const { data } = useInvitation();
  if (data.loveStory.length === 0) return null;
  return (
    <section className="px-5 py-8">
      <SectionBar>Phóng sự dài kỳ: Họ đã yêu nhau thế nào?</SectionBar>
      <div>
        {data.loveStory.map((chapter) => (
          <Reveal key={chapter.id} className="border-b border-(--hw-text)/40 py-7 last:border-0">
            <article>
              <h3 className={HEADLINE}>{chapter.title}</h3>
              <p className="mt-2 text-sm font-semibold text-(--hw-accent)">{chapter.dateLabel}</p>
              {chapter.imageUrl && (
                <div className="relative mt-4">
                  <img
                    src={chapter.imageUrl}
                    alt={chapter.title}
                    loading="lazy"
                    className={`aspect-[4/3] w-full object-cover ${PRESS_PHOTO[photo]}`}
                  />
                  <Halftone />
                </div>
              )}
              <p className={`mt-4 ${chapter.story.length > 160 ? COLUMNS : "leading-relaxed"} ${DROP_CAP}`}>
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
  const { events, filter } = useCeremonies();
  return (
    <section className="px-5 py-8">
      <SectionBar>Lịch cưới hai nhà</SectionBar>
      <FamilyColumns
        className="border-b border-(--hw-text) py-5"
        labelClassName="hw-display text-lg font-bold"
      />
      <SideFilter
        filter={filter}
        className="mt-4 flex justify-center gap-5"
        tabClassName="border-b-2"
        activeClassName="border-(--hw-accent) font-semibold"
        idleClassName="border-transparent text-(--hw-muted)"
      />
      <div className="mt-4 space-y-5">
        {events.map(({ event, index }) => (
          <Reveal key={index} className={`border-2 bg-(--hw-surface) p-5 ${INK}`}>
            <h3 className={`text-center ${HEADLINE}`}>{event.title}</h3>
            <dl className="mt-4 divide-y divide-(--hw-text)/25 text-sm">
              {[
                { label: "Giờ", value: event.timeLabel },
                { label: "Âm lịch", value: event.lunarDateLabel },
                { label: "Tại", value: event.venueName },
                { label: "Địa chỉ", value: event.address },
              ].map(
                (row) =>
                  row.value && (
                    <div key={row.label} className="grid grid-cols-[4.5rem_1fr] py-2">
                      <dt className="text-(--hw-muted)">{row.label}</dt>
                      <dd className="font-semibold">{row.value}</dd>
                    </div>
                  ),
              )}
            </dl>
            <EventActions
              event={event}
              index={index}
              className="mt-3 flex flex-wrap gap-x-5"
              linkClassName="font-semibold underline decoration-(--hw-accent) decoration-2 underline-offset-4"
            />
          </Reveal>
        ))}
      </div>
      <DressCode className="mt-10" titleClassName="hw-display text-2xl font-bold" />
    </section>
  );
}

function Gallery() {
  const { photo } = useVariant<GazetteVariant>();
  const { data } = useInvitation();
  if (data.gallery.length === 0) return null;
  return (
    <section className="px-5 py-8">
      <SectionBar>Chùm ảnh trong ngày</SectionBar>
      <div className="mt-5 grid grid-cols-6 gap-x-3 gap-y-5">
        {data.gallery.map((image, index) => {
          const isLead = index % 5 === 0;
          return (
            <figure key={image.id} className={isLead ? "col-span-6" : "col-span-3"}>
              <div className={PRESS_PHOTO[photo]}>
                <PhotoButton image={image} index={index} isLarge={isLead} className="w-full" />
              </div>
              {image.caption && (
                <figcaption className="mt-1.5 text-xs text-(--hw-muted) italic">
                  Ảnh {index + 1}. {image.caption}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

/** The coupon readers cut out and send back. */
function Rsvp() {
  const { guest, openRsvp } = useInvitation();
  return (
    <section className="px-5 py-10">
      <div className="relative border-2 border-dashed border-(--hw-text) px-6 pt-9 pb-7 text-center">
        <Scissors
          aria-hidden="true"
          className="absolute -top-3.5 left-6 h-7 w-7 bg-(--hw-bg) px-1 text-(--hw-text)"
        />
        <h2 className={HEADLINE}>Phiếu báo tham dự</h2>
        <p className="mt-4 border-b border-dotted border-(--hw-text) pb-1 text-left text-sm">
          Tôi tên là: <strong>{guest?.name ?? ""}</strong>
        </p>
        <p className="mt-3 text-left text-sm text-(--hw-muted)">
          Cắt theo đường kẻ, hoặc bấm nút dưới đây cho nhanh.
        </p>
        <button
          type="button"
          onClick={openRsvp}
          className="mt-5 min-h-12 w-full bg-(--hw-primary) px-6 text-base font-semibold text-(--hw-on-primary)"
        >
          Xác nhận tham dự
        </button>
      </div>
    </section>
  );
}

function GuestbookSection() {
  const book = useGuestbook(useInvitation());
  return (
    <section className="px-5 py-8">
      <SectionBar>Thư bạn đọc</SectionBar>
      <GuestbookForm
        book={book}
        className="mt-5 space-y-3"
        fieldClassName="border border-(--hw-text) bg-(--hw-surface) px-3 py-2.5"
        buttonClassName="border-2 border-(--hw-text) px-6 font-semibold"
      />
      <div className="mt-7 columns-1 gap-6 @md:columns-2">
        {book.wishes.map((wish) => (
          <blockquote
            key={wish.id}
            className="mb-5 break-inside-avoid border-t border-(--hw-text)/40 pt-3"
          >
            <p className="leading-relaxed">“{wish.message}”</p>
            <footer className="mt-1 text-sm font-semibold">{wish.guestName}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

function WeddingGift() {
  const { openGift } = useInvitation();
  return (
    <section className="px-5 pt-4 pb-16">
      <SectionBar>Mục nhắn tin</SectionBar>
      <button
        type="button"
        onClick={openGift}
        className={`mt-5 w-full border-4 border-double p-6 text-center ${INK}`}
      >
        <span className="hw-display block text-3xl leading-snug font-bold">Mừng cưới từ xa</span>
        <span className="mt-1 block text-sm">
          Bạn ở xa không về kịp? <u className="font-semibold">Xem mã QR hai nhà</u>
        </span>
      </button>
    </section>
  );
}

const SECTIONS: ThemeSections = {
  hero: FrontPage,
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
    <div className="absolute inset-4 border-4 border-double border-(--hw-text)/60" />
  ),
};

function NewsprintGazetteTheme(props: WeddingThemeProps) {
  return (
    <InvitationShell {...props} reveal="slide" sections={SECTIONS} seal={SEAL} columnClassName="max-w-[640px]" />
  );
}

export default createFamily(NEWSPRINT_GAZETTE_PRESETS, () => NewsprintGazetteTheme);
