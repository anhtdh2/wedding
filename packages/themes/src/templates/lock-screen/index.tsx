"use client";

import * as React from "react";
import { m } from "framer-motion";
import { Calendar, ChevronRight, Heart, MapPin, MessageCircle, Phone, PhoneOff } from "lucide-react";
import { LOCK_SCREEN_PRESETS } from "../../presets/lock-screen";
import { getVietnamDateParts } from "../../shared/calendar";
import { DressCode } from "../../shared/DressCode";
import { FamilyColumns } from "../../shared/FamilyColumns";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/invitation-context";
import { CoverPhoto, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { EventActions, PhotoButton, SideFilter, useCeremonies } from "../../shared/parts";
import { CountdownFaces } from "../../shared/scenes";
import { createKitTheme } from "../../shared/template";
import { WeddingCalendar } from "../../shared/WeddingCalendar";

/** Màn hình khóa: the couple calls, and the invitation unfolds as notifications, chats and passes. */

const COPY = {
  letter: "Tụi mình cưới nhau rồi đây",
  story: "Tin nhắn đã ghim",
  events: "Lịch hẹn",
  gallery: "Ảnh yêu thích",
  rsvp: "Bạn đang nhập...",
  rsvpNote: "Trả lời một chạm thôi là tụi mình biết bạn tới hay không.",
  guestbook: "Nhắn vào nhóm",
  gift: "Ví mừng cưới",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(1.9rem,9cqw,2.7rem)] leading-tight font-semibold tracking-[-0.03em] text-balance",
  panel: "rounded-[1.75rem] bg-(--hw-surface) p-6",
  photo: "rounded-3xl",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "zoom",
  story: "centered",
  gallery: "tiles",
  rsvpClassName: "mx-4 rounded-[2.25rem] bg-(--hw-primary) text-(--hw-on-primary) [&_button]:bg-(--hw-surface) [&_button]:text-(--hw-text)",
};

const LEFT = "rounded-[1.4rem] rounded-bl-md bg-(--hw-surface)";
const RIGHT = "ml-auto rounded-[1.4rem] rounded-br-md bg-(--hw-primary) text-(--hw-on-primary)";

function CallOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName, coverImageUrl } = data.heroData;
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={0.9} className="bg-[#101014] text-white">
      {coverImageUrl && (
        <img src={coverImageUrl} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-55 blur-2xl" />
      )}
      <button
        type="button"
        onClick={onOpen}
        className="relative flex h-full w-full cursor-pointer flex-col items-center justify-between px-8 pt-[calc(var(--hw-view)*0.11)] pb-[calc(var(--hw-view)*0.09)] text-center"
      >
        <span>
          <span className="block text-white/80">Cuộc gọi đến cho {guestName ?? "bạn"}</span>
          <span className="hw-display mt-2 block text-4xl leading-tight font-semibold tracking-[-0.03em] text-balance">
            {groomName} &amp; {brideName}
          </span>
        </span>
        <span className="relative flex h-44 w-44 items-center justify-center">
          {!isOpening && [0, 1, 2].map((ring) => (
            <span key={ring} aria-hidden="true" style={{ animationDelay: `${ring * 0.8}s` }} className="hw-call-ring absolute inset-0 rounded-full border border-white/60" />
          ))}
          <m.span
            variants={{ closed: { scale: 1 }, opening: { scale: 9, borderRadius: "10%" } }}
            transition={{ duration: 1, ease: [0.6, 0, 0.2, 1] }}
            className="relative block h-36 w-36 overflow-hidden rounded-full bg-white/20"
          >
            {coverImageUrl ? (
              <img src={coverImageUrl} alt="" className="h-full w-full object-cover object-[50%_25%]" />
            ) : (
              <Heart className="absolute inset-0 m-auto h-14 w-14" />
            )}
          </m.span>
        </span>
        <m.span
          variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }}
          transition={{ duration: 0.25 }}
          className="flex w-full max-w-72 items-start justify-between text-sm"
        >
          <span aria-hidden="true" className="flex w-20 flex-col items-center gap-2.5 opacity-60">
            <span className="flex h-17 w-17 items-center justify-center rounded-full bg-[#ff3b30]">
              <PhoneOff className="h-7 w-7" />
            </span>
            Bận mất rồi
          </span>
          <span className="flex w-20 flex-col items-center gap-2.5">
            <span className="hw-call-answer flex h-17 w-17 items-center justify-center rounded-full bg-[#30d158]">
              <Phone className="h-7 w-7 fill-current" strokeWidth={0} />
            </span>
            Nghe máy
          </span>
        </m.span>
      </button>
    </OpeningCover>
  );
}

function Notice({
  icon,
  title,
  when,
  children,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  when: string;
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <Reveal isFirstScreen delay={delay} effect="rise" className="hw-glass flex items-center gap-3 rounded-[1.4rem] p-3.5 text-left">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--hw-primary) text-(--hw-on-primary)">
        {icon}
      </span>
      <span className="min-w-0 flex-1 text-sm leading-snug">
        <span className="flex justify-between gap-3">
          <strong className="font-semibold">{title}</strong>
          <span className="shrink-0 text-xs text-(--hw-muted)">{when}</span>
        </span>
        {children}
      </span>
    </Reveal>
  );
}

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, weddingDateIso, weddingDateLabel, tagline, coverImageUrl, astrologyBadge } = data.heroData;
  const date = getVietnamDateParts(weddingDateIso);
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden px-4 pt-[calc(var(--hw-screen)*0.075)] pb-7 text-center">
      {coverImageUrl ? (
        <CoverPhoto className="hw-breathe absolute inset-0 h-full w-full object-[50%_30%]" />
      ) : (
        <div className="absolute inset-0 bg-(--hw-primary)" />
      )}
      <div className="absolute inset-0 bg-linear-to-b from-black/55 via-transparent via-45% to-black/45" />
      <Reveal isFirstScreen className="relative text-white">
        <p className="text-lg font-medium">{date ? `${date.weekday}, ${date.day} tháng ${date.month}` : weddingDateLabel}</p>
        <p className="hw-display text-[clamp(5.5rem,29cqw,9.5rem)] leading-[0.95] font-semibold tracking-[-0.05em] tabular-nums">
          {date?.time ?? "11:00"}
        </p>
      </Reveal>
      <div className="relative space-y-2.5">
        <Reveal isFirstScreen delay={0.35} effect="rise" className="hw-glass rounded-[1.6rem] px-5 py-5 text-left">
          <p className="text-sm text-(--hw-muted)">{guest ? `Mời ${guest.name}` : "Mời bạn tới dự đám cưới"}</p>
          <h1 className="hw-display mt-1 text-[calc(clamp(1.8rem,8.6cqw,2.6rem)*var(--hw-fit))] leading-[1.15] font-semibold tracking-[-0.035em]">
            <span className="inline-block">{groomName}</span> <span className="inline-block">&amp; {brideName}</span>
          </h1>
          {astrologyBadge && <p className="mt-1 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </Reveal>
        <Notice icon={<MessageCircle className="h-5 w-5" />} title="Lời nhắn" when="bây giờ" delay={0.6}>
          <span className="line-clamp-2">{tagline}</span>
        </Notice>
        <Notice icon={<Calendar className="h-5 w-5" />} title="Lịch" when={date ? `${date.day}/${date.month}` : ""} delay={0.8}>
          Ngày cưới của {groomName} và {brideName}
        </Notice>
      </div>
    </section>
  );
}

function Widgets() {
  return (
    <section className="space-y-3.5 px-4 pt-20 pb-10">
      <Reveal className="rounded-[2rem] bg-(--hw-surface) p-6">
        <WeddingCalendar titleClassName="hw-display text-left text-xl font-semibold tracking-[-0.02em]" />
      </Reveal>
      <Reveal className="rounded-[2rem] bg-(--hw-surface) p-6">
        <p className="mb-4 font-semibold">Còn chừng này nữa thôi</p>
        <CountdownFaces face="rings" />
      </Reveal>
      <Reveal className="rounded-[2rem] bg-(--hw-surface) p-6 text-center empty:hidden">
        <FamilyColumns labelClassName="font-semibold text-(--hw-accent)" />
      </Reveal>
    </section>
  );
}

/** The story as the couple would scroll back to it: in their own chat. */
function Chat() {
  const { data } = useInvitation();
  const { groomName, brideName } = data.heroData;
  if (data.loveStory.length === 0) return null;
  return (
    <section className="px-4 py-14">
      <h2 className={`mb-8 px-2 ${DESIGN.heading}`}>{COPY.story}</h2>
      <div className="space-y-9">
        {data.loveStory.map((chapter, index) => {
          const isRight = index % 2 === 1;
          const bubble = isRight ? RIGHT : LEFT;
          return (
            <div key={chapter.id} className="space-y-2">
              <p className="text-center text-xs text-(--hw-muted)">{chapter.dateLabel}</p>
              <p className={`px-3 text-xs text-(--hw-muted) ${isRight ? "text-right" : ""}`}>{isRight ? brideName : groomName}</p>
              {chapter.imageUrl && (
                <Reveal className={`w-[72%] overflow-hidden ${bubble}`}>
                  <img src={chapter.imageUrl} alt={chapter.title} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                </Reveal>
              )}
              <Reveal delay={0.15} className={`w-fit max-w-[84%] px-4 py-2.5 ${bubble}`}>
                <h3 className="font-semibold">{chapter.title}</h3>
              </Reveal>
              <Reveal delay={0.35} className={`w-fit max-w-[84%] px-4 py-2.5 text-[0.95rem] leading-relaxed ${bubble}`}>
                {chapter.story}
              </Reveal>
            </div>
          );
        })}
        <p aria-hidden="true" className={`flex w-fit gap-1.5 px-4 py-4 ${LEFT}`}>
          {[0, 1, 2].map((dot) => (
            <span key={dot} style={{ animationDelay: `${dot * 0.18}s` }} className="hw-typing h-2 w-2 rounded-full bg-(--hw-muted)" />
          ))}
        </p>
      </div>
    </section>
  );
}

/** Each ceremony is a pass, as kept in a phone's wallet. */
function Passes() {
  const { events, filter } = useCeremonies();
  return (
    <section className="px-4 py-14">
      <h2 className={`px-2 ${DESIGN.heading}`}>{COPY.events}</h2>
      <SideFilter
        filter={filter}
        className="mt-5 flex rounded-full bg-(--hw-text)/8 p-1"
        tabClassName="flex-1 rounded-full font-medium"
        activeClassName="bg-(--hw-surface) shadow-sm"
        idleClassName="text-(--hw-muted)"
      />
      <div className="mt-5 space-y-4">
        {events.map(({ event, index }) => {
          const date = getVietnamDateParts(event.dateIso);
          return (
            <Reveal key={index} effect="tilt" className="overflow-hidden rounded-[2rem] bg-(--hw-surface)">
              <div className="flex items-end justify-between gap-4 bg-(--hw-primary) px-6 py-5 text-(--hw-on-primary)">
                <h3 className="hw-display text-2xl leading-tight font-semibold tracking-[-0.03em]">{event.title}</h3>
                {date && (
                  <p className="hw-display shrink-0 text-4xl leading-none font-semibold tracking-[-0.04em] tabular-nums">
                    {date.day}/{date.month}
                  </p>
                )}
              </div>
              <div className="px-6 py-5">
                <p className="font-medium">{event.timeLabel}</p>
                {event.lunarDateLabel && <p className="text-sm text-(--hw-muted)">Nhằm ngày {event.lunarDateLabel}</p>}
                <p className="mt-4 flex gap-2.5">
                  <MapPin aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-(--hw-accent)" />
                  <span>
                    <span className="block font-medium">{event.venueName}</span>
                    <span className="block text-sm leading-relaxed text-(--hw-muted)">{event.address}</span>
                  </span>
                </p>
                <EventActions
                  event={event}
                  index={index}
                  className="mt-3 flex flex-wrap gap-x-5 border-t border-(--hw-text)/10 pt-2"
                  linkClassName="font-medium text-(--hw-accent)"
                />
              </div>
            </Reveal>
          );
        })}
      </div>
      <DressCode className="mt-12" titleClassName="hw-display text-xl font-semibold" />
    </section>
  );
}

function Memories() {
  const { gallery } = useInvitation().data;
  const [first, ...rest] = gallery;
  if (!first) return null;
  return (
    <section className="px-4 py-14">
      <h2 className={`flex items-center justify-between px-2 ${DESIGN.heading}`}>
        {COPY.gallery}
        <ChevronRight aria-hidden="true" className="h-7 w-7 text-(--hw-muted)" />
      </h2>
      <Reveal className="mt-6">
        <PhotoButton image={{ ...first, aspectRatio: "portrait" }} index={0} isLarge className="w-full rounded-[2rem]" />
      </Reveal>
      <div className="mt-3 flex snap-x gap-3 overflow-x-auto [scrollbar-width:none]">
        {rest.map((image, index) => (
          <PhotoButton
            key={image.id}
            image={{ ...image, aspectRatio: "square" }}
            index={index + 1}
            isLarge
            className="w-[44cqw] shrink-0 snap-start rounded-3xl"
          />
        ))}
      </div>
    </section>
  );
}

const SECTIONS = { countdown: Widgets, loveStory: Chat, eventInfo: Passes, gallery: Memories };

export default createFamily(LOCK_SCREEN_PRESETS, (variant) =>
  createKitTheme({ variant, tone: COPY, Hero, design: DESIGN, sections: SECTIONS, signature: CallOpening, backdrop: null }),
);
