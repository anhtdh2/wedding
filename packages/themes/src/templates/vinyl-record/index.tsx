"use client";

import * as React from "react";
import { m } from "framer-motion";
import { VINYL_RECORD_PRESETS } from "../../presets/vinyl-record";
import { getVietnamDateParts } from "../../shared/calendar";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/invitation-context";
import { CoverPhoto, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { createKitTheme } from "../../shared/template";
import type { VinylVariant } from "../../variant";

/** Đĩa than: the invitation is a record. Put the needle down, and the couple's story plays track by track. */

const COPY = {
  letter: "Phát hành lần đầu, và cũng là lần duy nhất. Thu âm bởi",
  story: "Mặt A",
  events: "Buổi diễn",
  gallery: "Mặt B, toàn ảnh",
  rsvp: "Bạn nghe cùng tụi mình nhé?",
  rsvpNote: "Giữ chỗ trước để tụi mình bật đúng bài bạn thích.",
  guestbook: "Yêu cầu bài hát",
  gift: "Ủng hộ ban nhạc",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.3rem,11.4cqw,3.7rem)] leading-[1.14] tracking-[-0.02em] text-balance",
  panel: "rounded-2xl bg-(--hw-surface) px-6 py-8",
  photo: "rounded-md",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "swing",
  countdown: "big",
  story: "timeline",
  events: "tickets",
  gallery: "deck",
  rsvpClassName: "bg-(--hw-primary) text-(--hw-on-primary) [&_button]:bg-(--hw-surface) [&_button]:text-(--hw-text)",
};

/** A pressed record with the couple on its label. */
function Record({ image, isSpinning, className = "" }: { image?: string; isSpinning: boolean; className?: string }) {
  return (
    <span className={`relative block aspect-square rounded-full shadow-[0_24px_40px_-18px_rgb(0_0_0/0.75)] ${className}`}>
      <span className={`hw-vinyl absolute inset-0 rounded-full ${isSpinning ? "hw-play" : ""}`}>
        <span className="absolute inset-[31%] overflow-hidden rounded-full border-4 border-(--hw-accent) bg-(--hw-accent)">
          {image && <img src={image} alt="" className="h-full w-full object-cover object-[50%_25%]" />}
        </span>
        <span className="absolute inset-0 m-auto h-2.5 w-2.5 rounded-full bg-(--hw-bg)" />
      </span>
      {/* The light stays where the lamp is while the record turns */}
      <span className="hw-vinyl-light absolute inset-0 rounded-full" />
    </span>
  );
}

function SleeveOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName, coverImageUrl } = data.heroData;
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.4} className="hw-paper bg-(--hw-bg)">
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-9 px-6 text-center"
      >
        <span>
          <span className="block text-sm text-(--hw-muted)">Đĩa tặng</span>
          <span className="hw-display mt-1 block text-3xl leading-tight text-balance">{guestName ?? "người quen của tụi mình"}</span>
        </span>
        <span className="relative block w-[min(280px,68%)]">
          <m.span
            variants={{ closed: { x: "18%", rotate: 0 }, opening: { x: "74%", rotate: 320 } }}
            transition={{ duration: 1.4, ease: [0.5, 0, 0.2, 1] }}
            className="absolute inset-[3%] block"
          >
            <Record image={coverImageUrl} isSpinning={false} />
          </m.span>
          <m.span
            variants={{ closed: { x: "0%" }, opening: { x: "-34%" } }}
            transition={{ duration: 1.3, ease: [0.5, 0, 0.2, 1] }}
            className="relative block aspect-square overflow-hidden rounded bg-(--hw-primary) text-(--hw-on-primary) shadow-[0_26px_40px_-20px_rgb(0_0_0/0.7)]"
          >
            {coverImageUrl && <img src={coverImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" />}
            <span className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent to-65%" />
            <span className="hw-display absolute inset-x-4 bottom-3.5 text-left text-2xl leading-tight text-white">
              {groomName} &amp; {brideName}
            </span>
          </m.span>
        </span>
        <m.span variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }} className="text-sm">
          Chạm để lấy đĩa ra
        </m.span>
      </button>
    </OpeningCover>
  );
}

function Hero({ deck }: { deck: VinylVariant["deck"] }) {
  const { data, guest } = useInvitation();
  const { groomName, brideName, weddingDateIso, weddingDateLabel, tagline, coverImageUrl, astrologyBadge } = data.heroData;
  const date = getVietnamDateParts(weddingDateIso);
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden px-6 pt-[calc(var(--hw-screen)*0.05)] pb-8">
      <div className={`relative mx-auto aspect-square w-full max-w-[min(25rem,calc(var(--hw-screen)*0.52))] ${deck === "table" ? "rounded-[2rem] bg-(--hw-primary) p-[7%] shadow-[0_30px_50px_-28px_rgb(0_0_0/0.8)]" : ""}`}>
        <Reveal isFirstScreen effect="zoom" className="h-full w-full">
          <Record image={coverImageUrl} isSpinning className="h-full w-full" />
        </Reveal>
        {/* The needle comes down on the first groove */}
        <svg aria-hidden="true" viewBox="0 0 60 140" className="hw-tonearm absolute -top-[2%] right-[-1%] h-[64%] text-(--hw-muted) drop-shadow-[0_8px_6px_rgb(0_0_0/0.45)]">
          <circle cx="42" cy="16" r="12" fill="currentColor" />
          <circle cx="42" cy="16" r="4.5" className="fill-(--hw-bg)" />
          <path d="M42 16 38 88 20 120" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
          <path d="M24 112 12 126l7 6 11-13Z" fill="currentColor" />
        </svg>
      </div>
      <div className="relative pt-8">
        <h1 className="hw-display text-[calc(clamp(2.8rem,14cqw,4.8rem)*var(--hw-fit))] leading-[1.04] tracking-[-0.03em]">
          <span className="block">{groomName}</span>
          <span className="block text-(--hw-accent)">{brideName}</span>
        </h1>
        <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-(--hw-muted)">{guest ? `Tặng ${guest.name}` : tagline}</p>
        {/* A player, stopped at the day itself */}
        <div className="mt-6">
          <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-(--hw-text)/15">
            <span className="hw-progress block h-full origin-left rounded-full bg-(--hw-accent)" />
          </span>
          <p className="mt-2 flex justify-between gap-4 text-sm tabular-nums">
            <span className="text-(--hw-muted)">{astrologyBadge ?? "Ngày quen nhau"}</span>
            <span className="shrink-0 font-medium">{date ? `${date.day}.${date.month}.${date.year}` : weddingDateLabel}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

/** The story as a track list: each chapter is a song, with its cover and its lyrics. */
function Tracks() {
  const { loveStory } = useInvitation().data;
  if (loveStory.length === 0) return null;
  return (
    <section className="px-6 py-20">
      <h2 className={DESIGN.heading}>{COPY.story}</h2>
      <ol className="mt-8">
        {loveStory.map((chapter, index) => (
          <li key={chapter.id} className="border-t border-(--hw-text)/20 py-8 last:border-b">
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="hw-display w-8 text-3xl text-(--hw-accent) tabular-nums">{index + 1}</span>
                <h3 className="hw-display min-w-0 flex-1 text-2xl leading-snug">{chapter.title}</h3>
                <span aria-hidden="true" className="flex h-6 items-end gap-0.5">
                  {[0, 1, 2, 3].map((bar) => (
                    <span
                      key={bar}
                      data-playing="true"
                      style={{ animationDelay: `${bar * -0.27 - index * 0.4}s` }}
                      className="hw-music-bar h-full w-1 origin-bottom rounded-full bg-(--hw-accent)"
                    />
                  ))}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-[1fr_1.15fr] items-start gap-5">
                {chapter.imageUrl && (
                  <img src={chapter.imageUrl} alt={chapter.title} loading="lazy" className="aspect-square w-full rounded-md object-cover shadow-lg" />
                )}
                <div className={chapter.imageUrl ? "" : "col-span-2"}>
                  <p className="text-sm font-medium text-(--hw-accent)">{chapter.dateLabel}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-(--hw-muted)">{chapter.story}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

const SECTIONS = { loveStory: Tracks };

export default createFamily(VINYL_RECORD_PRESETS, (variant) =>
  createKitTheme({
    variant,
    tone: COPY,
    Hero: () => <Hero deck={variant.deck} />,
    design: DESIGN,
    sections: SECTIONS,
    signature: SleeveOpening,
    waxClassName: "bg-(--hw-accent)",
  }),
);
