"use client";

import * as React from "react";
import { InvitationShell, useInvitation } from "../../shared/InvitationShell";
import { createKitSections, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { Seal, type SealMotif } from "../../shared/Seal";
import type { WeddingThemeProps } from "../../types";

/** Đôi Mình: a painted couple instead of a cover photo, for couples who have none or prefer not to show it. */

interface Scene {
  couple: { src: string; label: string };
  /** What stands behind the couple. */
  behind?: React.ReactNode;
  /** What stands in front of their feet. */
  front?: React.ReactNode;
  /** Without a tree above them the couple can stand taller. */
  isLarge?: boolean;
  corner: string;
  motif: SealMotif;
}

const HEADING = "hw-display text-[clamp(2.2rem,10.4cqw,3.3rem)] leading-[1.2] text-balance";

const DESIGN: KitDesign = {
  heading: HEADING,
  copy: {
    letter: "Trân trọng kính mời bạn tới dự ngày vui của hai đứa",
    story: "Chuyện hai đứa",
    events: "Lịch ngày vui",
    gallery: "Hình hai đứa",
    rsvp: "Bạn tới nha?",
    rsvpNote: "Bấm một cái để tụi mình biết mà để dành phần ngon cho bạn.",
    guestbook: "Chúc tụi mình gì đi",
    gift: "Mừng cưới",
  },
  // A ticket: notches on both sides, cut out of the panel itself
  panel:
    "rounded-2xl bg-(--hw-surface) px-7 py-10 [mask:radial-gradient(circle_13px_at_0_50%,transparent_96%,#000)_0_0/51%_100%_no-repeat,radial-gradient(circle_13px_at_100%_50%,transparent_96%,#000)_100%_0/51%_100%_no-repeat]",
  photo: "rounded-3xl",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  story: "offset",
  gallery: "prints",
  rsvpClassName: "",
};

function createStorybookTheme(scene: Scene) {
  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, tagline, astrologyBadge } = data.heroData;
    return (
      <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden pt-[max(2.25rem,calc(var(--hw-screen)*0.06))] text-center">
        <Reveal isFirstScreen className="relative z-10 px-6">
          <p className="mx-auto max-w-[30ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
            {guest ? `Thương mời ${guest.name}` : tagline}
          </p>
          <h1 className="hw-display mt-2 text-[clamp(2.2rem,10.6cqw,3.6rem)] leading-[1.14]">
            <span className="block">{groomName}</span>
            <span className="-my-1.5 block text-[0.5em] text-(--hw-accent)">&amp;</span>
            <span className="block">{brideName}</span>
          </h1>
          <DateLine className="mx-auto mt-4 max-w-xs" />
          {astrologyBadge && <p className="mt-3 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </Reveal>
        <div className="relative mt-2 h-[calc(var(--hw-screen)*0.63)]">
          {scene.behind}
          <img
            src={scene.couple.src}
            alt={scene.couple.label}
            fetchPriority="high"
            className={`absolute bottom-[4%] left-1/2 w-auto max-w-none -translate-x-1/2 ${scene.isLarge ? "h-[97%]" : "h-[64%]"}`}
          />
          {scene.front}
        </div>
      </section>
    );
  }

  const corner = (className: string) => (
    <img src={scene.corner} alt="" loading="lazy" className={`pointer-events-none absolute max-w-none ${className}`} />
  );
  const sections = createKitSections(Hero, {
    ...DESIGN,
    art: {
      rsvp: corner("-top-24 -right-48 w-80 opacity-60"),
    },
  });
  const seal = {
    art: <Seal motif={scene.motif} />,
    doorArt: <div className="hw-paper absolute inset-0" />,
  };
  const backdrop = <div className="hw-paper pointer-events-none absolute inset-0" />;

  return function StorybookTheme(props: WeddingThemeProps) {
    return <InvitationShell {...props} sections={sections} seal={seal} backdrop={backdrop} />;
  };
}

const MODERN_COUPLE = {
  src: "/art/couple-modern.webp",
  label: "Tranh vẽ chú rể mặc vest và cô dâu mặc váy cưới, cầm hoa",
};

const treeBehind = (src: string) => (
  <img src={src} alt="" className="absolute bottom-[5%] left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2" />
);

export const StorybookSakura = createStorybookTheme({
  couple: MODERN_COUPLE,
  behind: treeBehind("/art/tree-cherry.webp"),
  corner: "/art/tree-cherry.webp",
  motif: "wreath",
});

export const StorybookMaple = createStorybookTheme({
  couple: MODERN_COUPLE,
  behind: treeBehind("/art/tree-maple.webp"),
  corner: "/art/tree-maple.webp",
  motif: "wreath",
});

export const StorybookLotus = createStorybookTheme({
  couple: {
    src: "/art/couple-traditional.webp",
    label: "Tranh vẽ chú rể áo dài xanh khăn đóng và cô dâu áo dài đỏ ôm hoa sen",
  },
  isLarge: true,
  behind: (
    <span className="absolute bottom-[20%] left-1/2 aspect-square w-[min(92%,calc(var(--hw-screen)*0.43))] -translate-x-1/2 rounded-full bg-linear-to-b from-[#F3D9A4] to-[#F8E7C6]" />
  ),
  front: (
    <>
      <img src="/art/lotus-pond.webp" alt="" className="absolute -bottom-[12%] -left-[62%] w-[92%] max-w-none" />
      <img src="/art/lotus-pond.webp" alt="" className="absolute -right-[62%] -bottom-[12%] w-[92%] max-w-none -scale-x-100" />
    </>
  ),
  corner: "/art/lotus-pond.webp",
  motif: "joy",
});
