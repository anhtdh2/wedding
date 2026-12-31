"use client";

import * as React from "react";
import { GOLDEN_JOY_PRESETS } from "../../presets/golden-joy";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { Seal } from "../../shared/Seal";
import { createKitTheme } from "../../shared/template";
import type { InvitationCopy } from "../../shared/tones";

/** Song Hỷ Vàng: cream brocade, a gold double joy the size of a hand, white and pink peonies. */

const HEADING = "hw-display text-[clamp(2.1rem,9.6cqw,3.1rem)] leading-[1.22] text-balance";

const COPY: InvitationCopy = {
  letter: "Hai họ chúng tôi trân trọng báo tin lễ thành hôn của",
  story: "Lương duyên",
  events: "Giờ lành ngày tốt",
  gallery: "Ảnh ngày vui",
  rsvp: "Kính mời quý khách",
  rsvpNote: "Sự hiện diện của quý khách là niềm vinh hạnh cho hai gia đình.",
  guestbook: "Lời chúc phúc",
  gift: "Mừng cưới",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: HEADING,
  panel: "rounded-t-full bg-(--hw-surface) px-8 pt-24 pb-10 shadow-[0_18px_40px_-26px_rgb(80_50_0/0.6)] ring-1 ring-(--hw-accent)/50",
  photo: "rounded-t-full",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "unfold",
  countdown: "flip",
  story: "stack",
  events: "doors",
  gallery: "coverflow",
  rsvpClassName: "hw-silk bg-(--hw-primary) text-(--hw-on-primary) [&_button]:bg-(--hw-surface) [&_button]:text-(--hw-primary)",
  art: {
    letter: (
      <img src="/art/peony-blush.webp" alt="" loading="lazy" className="pointer-events-none absolute -bottom-12 -left-24 w-72 rotate-12" />
    ),
    gift: (
      <img src="/art/peony-blush.webp" alt="" loading="lazy" className="pointer-events-none absolute -right-24 -bottom-8 w-80 -scale-x-100" />
    ),
  },
};

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden pt-9 pb-9 text-center">
      <div className="hw-silk absolute inset-0 opacity-70" />
      <div className="absolute inset-0 bg-radial from-(--hw-bg) from-20% to-transparent to-75%" />
      <p className="relative max-w-[32ch] px-6 text-sm leading-relaxed text-balance text-(--hw-muted)">
        {guest ? `Kính mời ${guest.name}` : tagline}
      </p>
      <Reveal isFirstScreen className="relative mt-4 w-full">
        {coverImageUrl ? (
          <div className="relative mx-auto h-[calc(var(--hw-screen)*0.42)] w-[62%]">
            <div className="hw-gold absolute -inset-1.5 rounded-t-full" />
            <CoverPhoto className="absolute inset-0 h-full w-full rounded-t-full object-top" />
          </div>
        ) : (
          <div className="h-[calc(var(--hw-screen)*0.2)]" />
        )}
        <Seal
          motif="joy"
          waxClassName="hw-gold"
          className={`mx-auto ${coverImageUrl ? "relative -mt-16 h-32 w-32" : "h-52 w-52"}`}
        />
        <img src="/art/peony-blush.webp" alt="" className="pointer-events-none absolute -bottom-[8%] -left-[16%] w-[54%] max-w-none drop-shadow-lg" />
        <img src="/art/peony-blush.webp" alt="" className="pointer-events-none absolute -right-[18%] -bottom-[4%] w-[46%] max-w-none -scale-x-100 drop-shadow-lg" />
      </Reveal>
      <Reveal isFirstScreen className="relative mt-5 px-6">
        <h1 className="hw-display text-[calc(clamp(2.3rem,11cqw,3.7rem)*var(--hw-fit))] leading-[1.14] text-(--hw-primary)">
          <span className="inline-block">{groomName}</span>
          <span className="mx-3 inline-block text-[0.6em] text-(--hw-accent)">&amp;</span>
          <span className="inline-block">{brideName}</span>
        </h1>
        <DateLine className="mx-auto mt-5 max-w-xs" />
        {astrologyBadge && <p className="mt-3 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </Reveal>
    </section>
  );
}

export default createFamily(GOLDEN_JOY_PRESETS, (variant) =>
  createKitTheme({
    variant: { seal: "joy", ...variant },
    tone: COPY,
    Hero,
    design: DESIGN,
    waxClassName: "hw-gold",
    door: <div className="hw-silk absolute inset-0" />,
  }),
);
