"use client";

import * as React from "react";
import { COLOR_VEIL_PRESETS } from "../../presets/color-veil";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, ScrollCue, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { createKitTheme } from "../../shared/template";
import type { InvitationCopy } from "../../shared/tones";

/**
 * Màn sương: one photo fills the screen and sinks into a deep color, where two names stand tall. Its
 * themes differ only in color, type and words.
 */

const HEADING = "hw-display text-[clamp(2.1rem,9.6cqw,3.1rem)] leading-[1.22] font-light text-balance";

const COPY: InvitationCopy = {
  letter: "Hai gia đình chúng tôi trân trọng kính mời bạn tới chung vui trong lễ cưới của",
  story: "Đường tới nhau",
  events: "Ngày chung đôi",
  gallery: "Khoảnh khắc",
  rsvp: "Bạn sẽ đến chứ?",
  rsvpNote: "Hãy báo cho tụi mình một tiếng để bàn tiệc hôm đó có đủ người thương.",
  guestbook: "Lời chúc gửi lại",
  gift: "Quà mừng từ xa",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: HEADING,
  panel: "bg-(--hw-surface) px-6 py-9",
  photo: "",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "blur",
  countdown: "rings",
  story: "overlap",
  events: "cards",
  gallery: "strip",
  rsvpClassName:
    "bg-(--hw-primary) text-(--hw-on-primary) [&_button]:bg-(--hw-on-primary) [&_button]:text-(--hw-primary)",
  art: {
    letter: <div className="hw-leaf-light pointer-events-none absolute -inset-10 opacity-50" />,
  },
};

function Hero() {
  const { data, guest } = useInvitation();
  const { groomName, brideName, coverImageUrl, weddingDateLabel, tagline, astrologyBadge } =
    data.heroData;
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col justify-end overflow-hidden bg-(--hw-primary) text-(--hw-on-primary)">
      {coverImageUrl ? (
        <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(#000_38%,rgb(0_0_0/0.55)_56%,rgb(0_0_0/0.16)_70%,transparent_82%)]">
          <CoverPhoto className="hw-soft-sides hw-breathe h-[92%] w-full object-top" />
          {/* The photo leans toward the color it sinks into */}
          <span className="absolute inset-0 bg-(--hw-primary) opacity-25 mix-blend-color" />
        </div>
      ) : (
        <div className="hw-leaf-light absolute inset-0 opacity-70 invert" />
      )}
      <Reveal isFirstScreen className="relative px-7 pb-10">
        <p className="text-sm">{guest ? `Kính mời ${guest.name}` : "Tụi mình cưới"}</p>
        <h1 className="hw-display mt-2 leading-[1.1] font-light [text-shadow:0_0_0.6em_var(--hw-primary)]">
          <span className="block text-[calc(clamp(2.4rem,12.2cqw,4.2rem)*var(--hw-fit))]">{groomName}</span>
          <span className="block text-right text-[calc(clamp(2.4rem,12.2cqw,4.2rem)*var(--hw-fit))]">
            <span className="mr-[0.2em] text-[0.7em] italic opacity-80">&amp;</span>
            {brideName}
          </span>
        </h1>
        <div className="mt-6 flex items-end justify-between gap-6 border-t border-current/30 pt-4">
          <p className="hw-display shrink-0 text-xl">{weddingDateLabel}</p>
          <p className="max-w-[24ch] text-right text-xs leading-relaxed text-balance opacity-85">
            {astrologyBadge ?? tagline}
          </p>
        </div>
        <ScrollCue className="mt-6 opacity-70" />
      </Reveal>
    </section>
  );
}

export default createFamily(COLOR_VEIL_PRESETS, (variant) =>
  createKitTheme({ variant, tone: COPY, Hero, design: DESIGN }),
);
