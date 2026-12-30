"use client";

import * as React from "react";
import { InvitationShell, useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, createKitSections, DateLine, type KitDesign } from "../../shared/kit";
import { MirrorFrame } from "../../shared/MirrorFrame";
import { Reveal } from "../../shared/motion";
import { Seal } from "../../shared/Seal";
import type { WeddingThemeProps } from "../../types";

/** Gương Xưa: grandmother's dressing table. A gilded mirror, a string of pearls, light from the window. */

const HEADING = "hw-display text-[clamp(2rem,9cqw,2.9rem)] leading-[1.25] font-light italic text-balance";

const DESIGN: KitDesign = {
  heading: HEADING,
  copy: {
    letter: "Trân trọng báo tin lễ thành hôn của hai con chúng tôi",
    story: "Soi lại chuyện mình",
    events: "Giờ lành, chốn hẹn",
    gallery: "Trong hộp ảnh cũ",
    rsvp: "Mong được đón bạn",
    rsvpNote: "Xin báo trước để gia đình tiếp đón chu đáo.",
    guestbook: "Đôi lời gửi lại",
    gift: "Mừng ngày vui",
  },
  panel: "border border-(--hw-accent)/45 bg-(--hw-surface) px-6 py-9 outline outline-offset-4 outline-(--hw-accent)/25",
  photo: "rounded-[50%]",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  story: "centered",
  gallery: "prints",
  rsvpClassName: "hw-tint hw-paper",
  art: {
    letter: (
      <img src="/art/pearls.webp" alt="" loading="lazy" className="pointer-events-none absolute -top-40 -left-[8%] w-[116%] max-w-none" />
    ),
    events: <div className="hw-leaf-light pointer-events-none absolute -inset-10 opacity-60" />,
    gift: (
      <img src="/art/orchid.webp" alt="" loading="lazy" className="pointer-events-none absolute -right-16 -bottom-6 w-72 opacity-95" />
    ),
  },
};

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden pt-9 pb-9 text-center">
      <div className="hw-leaf-light pointer-events-none absolute -inset-10 opacity-75" />
      <p className="relative max-w-[30ch] px-6 text-sm leading-relaxed text-balance text-(--hw-muted)">
        {guest ? `Kính mời ${guest.name}` : tagline}
      </p>
      <Reveal isFirstScreen className="relative mt-4 w-[min(76cqw,calc(var(--hw-screen)*0.42))]">
        <MirrorFrame>
          {coverImageUrl ? (
            <CoverPhoto className="hw-breathe h-full w-full" />
          ) : (
            <div className="hw-mirror-glass absolute inset-0" />
          )}
        </MirrorFrame>
        <img src="/art/pearls.webp" alt="" className="pointer-events-none absolute -bottom-[7%] left-[1%] w-[98%] max-w-none" />
      </Reveal>
      <Reveal isFirstScreen className="relative mt-8 px-6">
        <h1 className="hw-display text-[clamp(2.2rem,10.4cqw,3.5rem)] leading-[1.16] font-light">
          <span className="block">{groomName}</span>
          <span className="block text-[0.5em] text-(--hw-accent) italic">và</span>
          <span className="block">{brideName}</span>
        </h1>
        <DateLine className="mx-auto mt-5 max-w-xs" />
        {astrologyBadge && <p className="mt-3 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
      </Reveal>
    </section>
  );
}

const SECTIONS = createKitSections(Hero, DESIGN);

const SEAL = {
  art: <Seal motif="wreath" waxClassName="bg-(--hw-accent)" />,
  doorArt: <div className="hw-paper absolute inset-0" />,
};

export function AntiqueMirrorTheme(props: WeddingThemeProps) {
  return (
    <InvitationShell
      {...props}
      sections={SECTIONS}
      seal={SEAL}
      backdrop={<div className="hw-paper pointer-events-none absolute inset-0" />}
    />
  );
}
