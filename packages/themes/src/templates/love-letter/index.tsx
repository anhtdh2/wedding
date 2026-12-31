"use client";

import * as React from "react";
import { LOVE_LETTER_PRESETS } from "../../presets/love-letter";
import { EnvelopeBack, EnvelopeFlap, EnvelopePocket } from "../../shared/Envelope";
import { createFamily } from "../../shared/family";
import { Flower, type FlowerName } from "../../shared/Flower";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { getInitial, Seal } from "../../shared/Seal";
import { createKitTheme } from "../../shared/template";
import type { InvitationCopy } from "../../shared/tones";
import type { LetterVariant } from "../../variant";

/**
 * Phong thư hoa: a letter with wedding photos slipping out of it, held by flowers and pearls. Each
 * paper comes with its own flowers.
 */

/** Where a painting lies on the envelope, by the way it grows. */
const FLOWER_PLACES: Partial<Record<FlowerName, string>> = {
  orchid: "-right-[17%] -bottom-[36%] w-[84%] rotate-[10deg]",
  "peony-ivory": "-right-[20%] -bottom-[32%] w-[72%] -scale-x-100",
  daisy: "-right-[24%] -bottom-[30%] w-[78%] -scale-x-100",
  lavender: "-right-[22%] -bottom-[28%] w-[80%] -scale-x-100",
  pampas: "-right-[26%] -bottom-[30%] w-[88%] -scale-x-100",
};
const CORNER_PLACE = "-right-[20%] -bottom-[32%] w-[68%] -scale-x-100";

const HEADING = "hw-display text-[clamp(2.3rem,11cqw,3.4rem)] leading-[1.2] text-balance";

const COPY: InvitationCopy = {
  letter: "Trân trọng báo tin lễ thành hôn của con chúng tôi",
  story: "Những lá thư cũ",
  events: "Hẹn gặp bạn",
  gallery: "Ảnh kẹp trong thư",
  rsvp: "Hồi âm cho tụi mình nhé",
  rsvpNote: "Một dòng báo trước để hai gia đình chuẩn bị chỗ ngồi thật chu đáo.",
  guestbook: "Viết lời chúc",
  gift: "Gửi quà mừng",
};

const DESIGN: Omit<KitDesign, "copy" | "art"> = {
  heading: HEADING,
  panel: "hw-paper rounded-[1.75rem] bg-(--hw-surface) px-6 py-9 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)]",
  photo: "rounded-2xl",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "unfold",
  countdown: "row",
  story: "stack",
  events: "cards",
  gallery: "deck",
  rsvpClassName: "hw-paper hw-tint",
};

function createLetterTheme(variant: LetterVariant) {
  const { envelope: paper, wax, flower: flowerName, hasPearls } = variant;
  const flowerPlace = `${FLOWER_PLACES[flowerName] ?? CORNER_PLACE} drop-shadow-lg`;
  const flower = (className: string) => <Flower name={flowerName} isLazy className={className} />;

  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;
    const second = data.gallery.find((image) => image.url !== coverImageUrl);

    return (
      <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden pt-[max(2.5rem,calc(var(--hw-screen)*0.065))] pb-9 text-center">
        <Reveal isFirstScreen className="relative px-6">
          <p className="mx-auto max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance text-(--hw-muted)">
            {guest ? `Thân gửi ${guest.name}` : tagline}
          </p>
          <h1 className="hw-display mt-3 text-[calc(clamp(2.7rem,13.5cqw,4.4rem)*var(--hw-fit))] leading-[1.12]">
            <span className="block">{groomName}</span>
            <span className="-my-[0.18em] block text-[0.55em] text-(--hw-accent)">&amp;</span>
            <span className="block">{brideName}</span>
          </h1>
        </Reveal>

        <div
          style={{ color: paper }}
          className="relative mx-auto mt-[calc(var(--hw-screen)*0.19)] aspect-[320/212] w-[min(78%,calc(var(--hw-screen)*0.365))] drop-shadow-[0_24px_28px_rgb(0_0_0/0.25)]"
        >
          <div className="absolute inset-x-0 bottom-[99.5%] h-[60%] -scale-y-100">
            <EnvelopeFlap isOpen />
          </div>
          <EnvelopeBack />
          <Reveal isFirstScreen className="absolute inset-x-0 -top-[66%] h-[130%]">
            {second && (
              <img
                src={second.thumbUrl ?? second.url}
                alt=""
                className="absolute top-[13%] right-[9%] h-[78%] w-[44%] rotate-9 border-[6px] border-white object-cover shadow-lg"
              />
            )}
            <CoverPhoto
              className={`absolute top-0 h-[92%] w-[54%] -rotate-4 border-[6px] border-white shadow-xl ${second ? "left-[11%]" : "left-[23%]"}`}
            />
          </Reveal>
          <EnvelopePocket />
          <span className="hw-paper absolute inset-0 opacity-60 [clip-path:polygon(0_0,50%_42%,100%_0,100%_100%,0_100%)]" />
          {hasPearls && (
            <img src="/art/pearls.webp" alt="" className="pointer-events-none absolute top-[34%] -left-[7%] w-[112%] max-w-none drop-shadow-sm" />
          )}
          <span className="absolute top-[50%] left-1/2 h-[4.6rem] w-[4.6rem] -translate-x-1/2 -translate-y-1/2">
            <Seal motif="blank" wax={wax}>
              <span className="text-xl leading-none">
                {getInitial(groomName)}
                <span className="mx-px text-sm">&amp;</span>
                {getInitial(brideName)}
              </span>
            </Seal>
          </span>
          {flower(flowerPlace)}
        </div>

        <Reveal isFirstScreen className="relative mt-14 px-8">
          <DateLine className="mx-auto max-w-xs" />
          {astrologyBadge && <p className="mt-3 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </Reveal>
      </section>
    );
  }

  return createKitTheme({
    variant,
    tone: COPY,
    Hero,
    waxClassName: "bg-(--hw-accent)",
    design: {
      ...DESIGN,
      art: {
        letter: flower("-right-24 -bottom-16 w-72 -rotate-12 opacity-90"),
        rsvp: flower("-top-14 -left-24 w-64 rotate-[160deg] opacity-90"),
        gift: flower("-right-20 -bottom-10 w-72 opacity-95"),
      },
    },
    envelope: {
      color: paper,
      wax,
      art: (
        <>
          {hasPearls && (
            <img src="/art/pearls.webp" alt="" className="absolute top-[42%] -left-[6%] w-[112%] max-w-none" />
          )}
          <Flower name={flowerName} className={flowerPlace} />
        </>
      ),
    },
  });
}

export default createFamily(LOVE_LETTER_PRESETS, createLetterTheme);
