"use client";

import * as React from "react";
import { STORYBOOK_PRESETS } from "../../presets/storybook";
import { createFamily } from "../../shared/family";
import { Flower } from "../../shared/Flower";
import { useInvitation } from "../../shared/InvitationShell";
import { DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { StarField } from "../../shared/StarField";
import { createKitTheme } from "../../shared/template";
import type { InvitationCopy } from "../../shared/tones";
import type { StorybookVariant } from "../../variant";

/** Đôi Mình: a painted couple instead of a cover photo, for couples who have none or prefer not to show it. */

const COUPLES = {
  modern: {
    src: "/art/couple-modern.webp",
    label: "Tranh vẽ chú rể mặc vest và cô dâu mặc váy cưới, cầm hoa",
  },
  traditional: {
    src: "/art/couple-traditional.webp",
    label: "Tranh vẽ chú rể áo dài xanh khăn đóng và cô dâu áo dài đỏ ôm hoa sen",
  },
};

interface Scene {
  /** What stands behind the couple. */
  behind?: React.ReactNode;
  /** What stands in front of their feet. */
  front?: React.ReactNode;
  /** Without a tree above them the couple can stand taller. */
  isLarge?: boolean;
  corner: string;
}

const treeBehind = (src: string) => (
  <img src={src} alt="" className="absolute bottom-[5%] left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2" />
);

const MOON =
  "absolute bottom-[20%] left-1/2 aspect-square w-[min(92%,calc(var(--hw-screen)*0.43))] -translate-x-1/2 rounded-full bg-linear-to-b";

const SCENES: Record<StorybookVariant["scene"], Scene> = {
  cherry: { behind: treeBehind("/art/tree-cherry.webp"), corner: "/art/tree-cherry.webp" },
  maple: { behind: treeBehind("/art/tree-maple.webp"), corner: "/art/tree-maple.webp" },
  apricot: { behind: treeBehind("/art/tree-apricot.webp"), corner: "/art/tree-apricot.webp" },
  lotus: {
    isLarge: true,
    behind: <span className={`${MOON} from-[#F3D9A4] to-[#F8E7C6]`} />,
    front: (
      <>
        <img src="/art/lotus-pond.webp" alt="" className="absolute -bottom-[12%] -left-[62%] w-[92%] max-w-none" />
        <img src="/art/lotus-pond.webp" alt="" className="absolute -right-[62%] -bottom-[12%] w-[92%] max-w-none -scale-x-100" />
      </>
    ),
    corner: "/art/lotus-pond.webp",
  },
  hydrangea: {
    isLarge: true,
    behind: <span className={`${MOON} from-white to-[#D5E3F6]`} />,
    front: (
      <>
        <Flower name="hydrangea-pink" isMirrored className="-right-[30%] -bottom-[9%] w-[64%] drop-shadow-lg" />
        <Flower name="hydrangea-blue" className="-bottom-[10%] -left-[30%] w-[72%] drop-shadow-lg" />
      </>
    ),
    corner: "/art/hydrangea-blue.webp",
  },
  moon: {
    isLarge: true,
    behind: (
      <>
        <StarField className="absolute inset-x-0 -top-[58%] h-[150%] w-full" />
        <span className={`${MOON} from-[#FFF6D8] to-[#F2D79C] shadow-[0_0_80px_10px_rgb(242_215_156/0.45)]`} />
      </>
    ),
    front: (
      <>
        <Flower name="lavender" className="-bottom-[8%] -left-[24%] w-[58%]" />
        <Flower name="lavender" isMirrored className="-right-[26%] -bottom-[9%] w-[54%]" />
      </>
    ),
    corner: "/art/branch-white.webp",
  },
};

const HEADING = "hw-display text-[clamp(2.2rem,10.4cqw,3.3rem)] leading-[1.2] text-balance";

const COPY: InvitationCopy = {
  letter: "Trân trọng kính mời bạn tới dự ngày vui của hai đứa",
  story: "Chuyện hai đứa",
  events: "Lịch ngày vui",
  gallery: "Hình hai đứa",
  rsvp: "Bạn tới nha?",
  rsvpNote: "Bấm một cái để tụi mình biết mà để dành phần ngon cho bạn.",
  guestbook: "Chúc tụi mình gì đi",
  gift: "Mừng cưới",
};

const DESIGN: Omit<KitDesign, "copy" | "art"> = {
  heading: HEADING,
  // A ticket: notches on both sides, cut out of the panel itself
  panel:
    "rounded-2xl bg-(--hw-surface) px-7 py-10 [mask:radial-gradient(circle_13px_at_0_50%,transparent_96%,#000)_0_0/51%_100%_no-repeat,radial-gradient(circle_13px_at_100%_50%,transparent_96%,#000)_100%_0/51%_100%_no-repeat]",
  photo: "rounded-3xl",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "swing",
  countdown: "row",
  story: "path",
  events: "tickets",
  gallery: "prints",
  rsvpClassName: "",
};

function createStorybookTheme(variant: StorybookVariant) {
  const scene = SCENES[variant.scene];
  const couple = COUPLES[variant.couple];
  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, tagline, astrologyBadge } = data.heroData;
    return (
      <section className="relative flex min-h-(--hw-screen) flex-col justify-between overflow-hidden pt-[max(2.25rem,calc(var(--hw-screen)*0.06))] text-center">
        <Reveal isFirstScreen className="relative z-10 px-6">
          <p className="mx-auto max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance text-(--hw-muted)">
            {guest ? `Thương mời ${guest.name}` : tagline}
          </p>
          <h1 className="hw-display mt-2 text-[calc(clamp(2.2rem,10.6cqw,3.6rem)*var(--hw-fit))] leading-[1.14]">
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
            src={couple.src}
            alt={couple.label}
            fetchPriority="high"
            className={`absolute bottom-[4%] left-1/2 w-auto max-w-none -translate-x-1/2 ${scene.isLarge ? "h-[97%]" : "h-[64%]"}`}
          />
          {scene.front}
        </div>
      </section>
    );
  }

  return createKitTheme({
    variant,
    tone: COPY,
    Hero,
    design: {
      ...DESIGN,
      art: {
        rsvp: (
          <img
            src={scene.corner}
            alt=""
            loading="lazy"
            className="pointer-events-none absolute -top-24 -right-48 w-80 max-w-none opacity-60"
          />
        ),
      },
    },
  });
}

export default createFamily(STORYBOOK_PRESETS, createStorybookTheme);
