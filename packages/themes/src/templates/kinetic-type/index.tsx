"use client";

import * as React from "react";
import { m } from "framer-motion";
import { KINETIC_TYPE_PRESETS } from "../../presets/kinetic-type";
import { getVietnamDateParts } from "../../shared/calendar";
import { FamilyColumns } from "../../shared/FamilyColumns";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/invitation-context";
import { CoverPhoto, type KitDesign } from "../../shared/kit";
import { Letters, LitWords, Reveal } from "../../shared/motion";
import { OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { CountdownFaces } from "../../shared/scenes";
import { createKitTheme } from "../../shared/template";
import type { KineticVariant } from "../../variant";

/** Chữ lớn: a poster that will not sit still. Two names, two colors, and type as big as the screen. */

const COPY = {
  letter: "Tụi mình cưới. Thật.",
  story: "Sao mà cưới?",
  events: "Ở đâu? Khi nào?",
  gallery: "Bằng chứng",
  rsvp: "Tới không?",
  rsvpNote: "Tới thì bấm. Không tới cũng bấm, để tụi mình biết đường.",
  guestbook: "Nói gì đi",
  gift: "Lì xì từ xa",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.8rem,14.5cqw,5rem)] leading-[1.08] tracking-[-0.03em] text-balance",
  panel: "border-t-4 border-(--hw-text) pt-6",
  photo: "",
  button: "bg-(--hw-text) text-(--hw-bg)!",
  reveal: "slide",
  countdown: "big",
  story: "spread",
  events: "poster",
  gallery: "columns",
  rsvpClassName: "bg-(--hw-primary) text-(--hw-on-primary) [&_button]:bg-(--hw-on-primary) [&_button]:text-(--hw-primary)!",
};

const REPEATS = [0, 1, 2, 3];

/** One line of words running past, over and over. */
function Marquee({ children, className = "", isReversed = false }: { children: React.ReactNode; className?: string; isReversed?: boolean }) {
  return (
    <div aria-hidden="true" className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div className={`hw-marquee inline-flex ${isReversed ? "[animation-direction:reverse]" : ""}`}>
        {REPEATS.map((copy) => (
          <span key={copy} className="shrink-0 pr-[0.35em]">
            {children}
          </span>
        ))}
      </div>
    </div>
  );
}

function TypeOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName } = data.heroData;
  const rows = [groomName, brideName, "Sắp cưới", groomName, brideName, "Sắp cưới"];
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={0.95} className="bg-(--hw-bg)">
      <button type="button" onClick={onOpen} className="relative h-full w-full cursor-pointer overflow-hidden text-center">
        <span className="absolute inset-0 flex flex-col justify-between py-2">
          {rows.map((row, index) => (
            <m.span
              key={index}
              variants={{ closed: { x: "0%" }, opening: { x: index % 2 ? "110%" : "-110%" } }}
              transition={{ duration: 0.9, delay: index * 0.05, ease: [0.7, 0, 0.3, 1] }}
              className={`block ${index % 3 === 2 ? "text-(--hw-primary)" : "text-(--hw-text)"}`}
            >
              <Marquee isReversed={index % 2 === 1} className="hw-display text-[calc(var(--hw-screen)*0.135)] leading-[1.18] tracking-[-0.04em]">
                {row}
              </Marquee>
            </m.span>
          ))}
        </span>
        <m.span
          variants={{ closed: { scale: 1 }, opening: { scale: 0 } }}
          transition={{ duration: 0.45, ease: [0.7, 0, 0.8, 0.4] }}
          className="absolute inset-0 m-auto flex h-52 w-52 flex-col items-center justify-center rounded-full bg-(--hw-primary) px-6 text-(--hw-on-primary)"
        >
          <span className="text-sm">Gửi {guestName ?? "bạn"}</span>
          <span className="hw-display mt-1 text-4xl leading-tight">Mở ra</span>
        </m.span>
      </button>
    </OpeningCover>
  );
}

function Hero({ layout }: { layout: KineticVariant["layout"] }) {
  const { data, guest } = useInvitation();
  const { groomName, brideName, weddingDateIso, weddingDateLabel, tagline, coverImageUrl, astrologyBadge } = data.heroData;
  const date = getVietnamDateParts(weddingDateIso);
  const dateText = date ? `${date.day}.${date.month}.${date.year}` : weddingDateLabel;
  // The longest word decides the size, so that no name breaks or runs out of the page
  const words = `${groomName} ${brideName}`.split(" ");
  const longest = Math.max(...words.map((word) => word.length));
  const size = `min(${Math.min(34, 118 / Math.max(longest, 3))}cqw, calc(var(--hw-screen) * ${Math.min(0.13, 0.72 / words.length)}))`;
  const names = [groomName, brideName].map((name, person) => (
    <span key={person} className={`block ${person ? "text-right text-(--hw-primary)" : ""}`}>
      {name.split(" ").map((word, index) => (
        <span key={index} className="block">
          <Letters text={word} delay={0.15 + person * 0.35 + index * 0.12} />{" "}
        </span>
      ))}
    </span>
  ));
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col overflow-hidden">
      <Marquee className="bg-(--hw-primary) py-2 text-sm font-semibold text-(--hw-on-primary)">
        {guest ? `Mời ${guest.name} tới dự đám cưới, ` : "Tụi mình sắp cưới, "}
        {dateText}, {tagline.toLowerCase().includes("mời") ? "mời bạn tới chung vui," : "hẹn gặp bạn,"}
      </Marquee>
      <div className="relative flex flex-1 flex-col justify-between px-5 pt-6 pb-6">
        <h1 style={{ fontSize: size }} className="hw-display relative z-10 leading-[1.02] tracking-[-0.045em]">
          {names}
        </h1>
        {coverImageUrl && (
          <Reveal
            isFirstScreen
            delay={0.7}
            effect="wipe"
            className={
              layout === "strip"
                ? "relative -mx-5 my-5 min-h-52 flex-1 overflow-hidden"
                : "relative my-5 min-h-52 w-[72%] flex-1 self-center overflow-hidden rounded-full"
            }
          >
            <CoverPhoto className="hw-breathe absolute inset-0 h-full w-full object-[50%_22%]" />
          </Reveal>
        )}
        <Reveal isFirstScreen delay={0.9} effect="rise" className="flex items-end justify-between gap-5">
          <p className="hw-display text-[clamp(1.9rem,10cqw,3rem)] leading-none tracking-[-0.03em] tabular-nums">{dateText}</p>
          <p className="max-w-[17ch] text-right text-xs leading-snug text-(--hw-muted)">{astrologyBadge ?? tagline}</p>
        </Reveal>
      </div>
    </section>
  );
}

function Countdown() {
  return (
    <section className="overflow-hidden py-16">
      <Marquee isReversed className="hw-display text-[22cqw] leading-[1.15] tracking-[-0.05em] text-(--hw-primary)">
        Đếm ngược
      </Marquee>
      <CountdownFaces face="big" className="mt-6 px-6" />
      <Reveal className="mt-12 px-6 text-center empty:hidden">
        <FamilyColumns labelClassName="font-semibold text-(--hw-primary)" />
      </Reveal>
    </section>
  );
}

/** Each line of the story lights up as it is read. */
function Story() {
  const { loveStory } = useInvitation().data;
  if (loveStory.length === 0) return null;
  return (
    <section className="py-16">
      <h2 className={`px-5 ${DESIGN.heading}`}>{COPY.story}</h2>
      {loveStory.map((chapter) => (
        <article key={chapter.id} className="mt-12">
          {chapter.imageUrl && (
            <Reveal effect="wipe">
              <img src={chapter.imageUrl} alt={chapter.title} loading="lazy" className="aspect-square w-full object-cover" />
            </Reveal>
          )}
          <div className="px-5 pt-6">
            <p className="text-sm font-semibold text-(--hw-primary)">{chapter.dateLabel}</p>
            <h3 className="hw-display mt-1 text-4xl leading-tight tracking-[-0.03em]">{chapter.title}</h3>
            <LitWords text={chapter.story} className="mt-4 text-2xl leading-snug font-semibold tracking-[-0.02em]" />
          </div>
        </article>
      ))}
    </section>
  );
}

const SECTIONS = { countdown: Countdown, loveStory: Story };

export default createFamily(KINETIC_TYPE_PRESETS, (variant) =>
  createKitTheme({
    variant,
    tone: COPY,
    Hero: () => <Hero layout={variant.layout} />,
    design: DESIGN,
    sections: SECTIONS,
    signature: TypeOpening,
    backdrop: null,
    waxClassName: "bg-(--hw-primary)",
  }),
);
