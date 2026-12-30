"use client";

import * as React from "react";
import { EnvelopeBack, EnvelopeFlap, EnvelopePocket } from "../../shared/Envelope";
import { InvitationShell, useInvitation, type ThemeSections } from "../../shared/InvitationShell";
import { CoverPhoto, createKitSections, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { getInitial, Seal } from "../../shared/Seal";
import type { WeddingThemeProps } from "../../types";

/**
 * Phong thư hoa: a letter with wedding photos slipping out of it, held by flowers and pearls. One design in
 * six papers; each paper comes with its own flowers.
 */

interface LetterPaper {
  /** Text color, which is what the envelope is made of. */
  envelope: string;
  wax: string;
  flower: { src: string; className: string };
  hasPearls: boolean;
}

const HEADING = "hw-display text-[clamp(2.3rem,11cqw,3.4rem)] leading-[1.2] text-balance";

const DESIGN: Omit<KitDesign, "art"> = {
  heading: HEADING,
  copy: {
    letter: "Trân trọng báo tin lễ thành hôn của con chúng tôi",
    story: "Những lá thư cũ",
    events: "Hẹn gặp bạn",
    gallery: "Ảnh kẹp trong thư",
    rsvp: "Hồi âm cho tụi mình nhé",
    rsvpNote: "Một dòng báo trước để hai gia đình chuẩn bị chỗ ngồi thật chu đáo.",
    guestbook: "Viết lời chúc",
    gift: "Gửi quà mừng",
  },
  panel: "hw-paper rounded-[1.75rem] bg-(--hw-surface) px-6 py-9 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)]",
  photo: "rounded-2xl",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  story: "offset",
  gallery: "prints",
  rsvpClassName: "hw-paper hw-tint",
};

function createLetterTheme(paper: LetterPaper) {
  const flower = (className: string) => (
    <img src={paper.flower.src} alt="" loading="lazy" className={`pointer-events-none absolute ${className}`} />
  );

  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;
    const second = data.gallery.find((image) => image.url !== coverImageUrl);

    return (
      <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden pt-[max(2.5rem,calc(var(--hw-screen)*0.065))] pb-9 text-center">
        <Reveal isFirstScreen className="relative px-6">
          <p className="mx-auto max-w-[30ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
            {guest ? `Thân gửi ${guest.name}` : tagline}
          </p>
          <h1 className="hw-display mt-3 text-[clamp(2.7rem,13.5cqw,4.4rem)] leading-[1.12]">
            <span className="block">{groomName}</span>
            <span className="-my-1 block text-[0.55em] text-(--hw-accent)">&amp;</span>
            <span className="block">{brideName}</span>
          </h1>
        </Reveal>

        <div
          className={`relative mx-auto mt-[calc(var(--hw-screen)*0.19)] aspect-[320/212] w-[min(78%,calc(var(--hw-screen)*0.365))] drop-shadow-[0_24px_28px_rgb(0_0_0/0.25)] ${paper.envelope}`}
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
          {paper.hasPearls && (
            <img src="/art/pearls.webp" alt="" className="pointer-events-none absolute top-[34%] -left-[7%] w-[112%] max-w-none drop-shadow-sm" />
          )}
          <span className="absolute top-[50%] left-1/2 h-[4.6rem] w-[4.6rem] -translate-x-1/2 -translate-y-1/2">
            <Seal motif="blank" waxClassName={paper.wax}>
              <span className="text-xl leading-none">
                {getInitial(groomName)}
                <span className="mx-px text-sm">&amp;</span>
                {getInitial(brideName)}
              </span>
            </Seal>
          </span>
          {flower(paper.flower.className)}
        </div>

        <Reveal isFirstScreen className="relative mt-14 px-8">
          <DateLine className="mx-auto max-w-xs" />
          {astrologyBadge && <p className="mt-3 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </Reveal>
      </section>
    );
  }

  const sections: ThemeSections = createKitSections(Hero, {
    ...DESIGN,
    art: {
      letter: flower("-right-24 -bottom-16 w-72 -rotate-12 opacity-90"),
      rsvp: flower("-top-14 -left-24 w-64 rotate-[160deg] opacity-90"),
      gift: flower("-right-20 -bottom-10 w-72 opacity-95"),
    },
  });
  const seal = {
    art: <Seal motif="wreath" waxClassName={paper.wax} />,
    doorArt: <div className="hw-paper absolute inset-0" />,
  };
  const envelope = {
    className: paper.envelope,
    waxClassName: paper.wax,
    art: (
      <>
        {paper.hasPearls && (
          <img src="/art/pearls.webp" alt="" className="absolute top-[42%] -left-[6%] w-[112%] max-w-none" />
        )}
        <img src={paper.flower.src} alt="" className={`absolute ${paper.flower.className}`} />
      </>
    ),
  };
  const backdrop = <div className="hw-paper pointer-events-none absolute inset-0" />;

  return function LoveLetterTheme(props: WeddingThemeProps) {
    return (
      <InvitationShell {...props} sections={sections} seal={seal} envelope={envelope} backdrop={backdrop} />
    );
  };
}

const ORCHID = {
  src: "/art/orchid.webp",
  className: "-right-[17%] -bottom-[36%] w-[84%] max-w-none rotate-[10deg] drop-shadow-lg",
};

export const LoveLetterIvory = createLetterTheme({
  envelope: "text-[#E9DDC6]",
  wax: "bg-[#B08D57]",
  flower: ORCHID,
  hasPearls: true,
});

export const LoveLetterBlush = createLetterTheme({
  envelope: "text-[#EDC3C4]",
  wax: "bg-[#B4616E]",
  flower: {
    src: "/art/peony-blush.webp",
    className: "-right-[20%] -bottom-[32%] w-[68%] max-w-none -scale-x-100 drop-shadow-lg",
  },
  hasPearls: false,
});

export const LoveLetterSage = createLetterTheme({
  envelope: "text-[#5E7560]",
  wax: "bg-[#C2A25F]",
  flower: {
    src: "/art/peony-ivory.webp",
    className: "-right-[20%] -bottom-[32%] w-[72%] max-w-none -scale-x-100 drop-shadow-lg",
  },
  hasPearls: false,
});

export const LoveLetterNavy = createLetterTheme({
  envelope: "text-[#2C4463]",
  wax: "bg-[#C2A25F]",
  flower: ORCHID,
  hasPearls: true,
});

export const LoveLetterBurgundy = createLetterTheme({
  envelope: "text-[#7A1626]",
  wax: "bg-[#C79A4B]",
  flower: {
    src: "/art/peony-crimson.webp",
    className: "-right-[20%] -bottom-[32%] w-[70%] max-w-none -scale-x-100 drop-shadow-lg",
  },
  hasPearls: true,
});

export const LoveLetterCocoa = createLetterTheme({
  envelope: "text-[#5B4034]",
  wax: "bg-[#D9B98A]",
  flower: {
    src: "/art/peony-ivory.webp",
    className: "-right-[20%] -bottom-[32%] w-[70%] max-w-none -scale-x-100 drop-shadow-lg",
  },
  hasPearls: false,
});
