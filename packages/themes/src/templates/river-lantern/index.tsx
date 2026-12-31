"use client";

import * as React from "react";
import { m } from "framer-motion";
import { RIVER_LANTERN_PRESETS } from "../../presets/river-lantern";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/invitation-context";
import { CoverPhoto, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { StarField } from "../../shared/StarField";
import { createKitTheme } from "../../shared/template";
import type { LanternVariant } from "../../variant";

/** Đèn hoa đăng: night on the river in Hội An. Light one lantern and the whole river answers. */

const COPY = {
  letter: "Thả một ngọn đèn, ước một điều, và tụi mình đã gặp nhau",
  story: "Xuôi theo dòng đèn",
  events: "Bến hẹn",
  gallery: "Dưới ánh đèn lồng",
  rsvp: "Thắp cùng tụi mình một ngọn đèn",
  rsvpNote: "Bạn báo trước một tiếng, tụi mình thắp thêm đèn cho bạn.",
  guestbook: "Thả lời chúc xuống sông",
  gift: "Gửi quà theo dòng nước",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.1rem,10cqw,3.2rem)] leading-[1.28] text-balance",
  panel: "rounded-[2rem] border border-(--hw-accent)/30 bg-(--hw-surface)/80 px-6 py-9",
  photo: "rounded-[1.75rem]",
  button: "rounded-full bg-(--hw-accent) text-(--hw-bg)! shadow-[0_0_34px_-4px_var(--hw-accent)]",
  reveal: "blur",
  countdown: "row",
  story: "path",
  events: "cards",
  gallery: "deck",
  rsvpClassName: "",
};

/** A silk lantern of Hội An: ribs, caps and a tassel, lit from inside. */
export function SilkLantern({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 150" style={style} className={`hw-lantern-glow text-(--hw-lantern,var(--hw-primary)) ${className}`}>
      <path d="M40 0v18" stroke="var(--hw-accent)" strokeWidth="1.5" />
      <rect x="27" y="17" width="26" height="6" rx="2" fill="var(--hw-accent)" />
      <path d="M28 23C2 34 2 78 28 90h24c26-12 26-56 0-67Z" fill="currentColor" />
      <ellipse cx="40" cy="57" rx="22" ry="29" fill="var(--hw-accent)" opacity="0.5" className="hw-flicker" />
      <path d="M40 23v67M33 23c-12 14-12 53 0 67M47 23c12 14 12 53 0 67M28 23C10 38 10 75 28 90M52 23c18 15 18 52 0 67" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" />
      <rect x="28" y="89" width="24" height="5" rx="2" fill="var(--hw-accent)" />
      <path d="M40 94v14M36 108h8l1.5 36h-11Z" stroke="var(--hw-accent)" fill="var(--hw-accent)" strokeWidth="1" />
    </svg>
  );
}

/** A paper lotus with a candle in it, afloat. */
function FloatingLantern({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 46" style={style} className={`hw-lantern-glow text-(--hw-lantern,var(--hw-primary)) ${className}`}>
      <ellipse cx="30" cy="38" rx="27" ry="5" fill="var(--hw-accent)" opacity="0.35" />
      <path d="M30 4C22 14 20 26 24 36h12C40 26 38 14 30 4Z" fill="currentColor" />
      <path d="M14 12c-3 10 2 20 12 25h4C24 26 20 18 14 12ZM46 12c3 10-2 20-12 25h-4c6-11 10-19 16-25Z" fill="currentColor" opacity="0.85" />
      <path d="M2 24c4 9 14 14 28 14S54 33 58 24c-9 0-18 5-28 5S11 24 2 24Z" fill="currentColor" />
      <ellipse cx="30" cy="24" rx="6" ry="10" fill="var(--hw-accent)" className="hw-flicker" />
    </svg>
  );
}

const RIVER = [
  { left: "6%", bottom: "10%", width: "17%", delay: 0 },
  { left: "70%", bottom: "6%", width: "19%", delay: -2.2 },
  { left: "38%", bottom: "16%", width: "12%", delay: -1.1 },
  { left: "82%", bottom: "24%", width: "9%", delay: -3 },
  { left: "20%", bottom: "27%", width: "8%", delay: -4 },
  { left: "54%", bottom: "30%", width: "6%", delay: -2.7 },
];

function River({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`hw-river pointer-events-none overflow-hidden ${className}`}>
      {RIVER.map(({ delay, ...place }) => (
        <FloatingLantern key={place.left} style={{ ...place, animationDelay: `${delay}s` }} className="hw-bob absolute" />
      ))}
    </div>
  );
}

const STRING = [
  { left: "-4%", width: "24%", top: "-3%", delay: 0 },
  { left: "22%", width: "16%", top: "-7%", delay: -1.4 },
  { left: "62%", width: "17%", top: "-6%", delay: -2.3 },
  { left: "80%", width: "25%", top: "-2%", delay: -0.8 },
];

function Hero({ frame }: { frame: LanternVariant["frame"] }) {
  const { data, guest } = useInvitation();
  const { groomName, brideName, tagline, coverImageUrl, astrologyBadge } = data.heroData;
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden px-6 pt-[calc(var(--hw-screen)*0.11)] pb-9 text-center">
      <StarField className="absolute inset-x-0 top-0 h-2/3 w-full opacity-70" />
      <River className="absolute inset-x-0 bottom-0 h-[46%]" />
      <Reveal isFirstScreen effect="zoom" className="relative w-[min(74%,calc(var(--hw-screen)*0.4))]">
        <span aria-hidden="true" className="hw-moonlight absolute -inset-[22%] rounded-full" />
        <div
          className={`relative overflow-hidden border-4 border-(--hw-accent)/80 shadow-[0_0_70px_-6px_var(--hw-accent)] ${frame === "moon" ? "aspect-square rounded-full" : "aspect-[4/5] rounded-[46%/38%]"}`}
        >
          {coverImageUrl ? (
            <CoverPhoto className="hw-breathe h-full w-full object-[50%_22%]" />
          ) : (
            <div className="hw-tint-strong h-full w-full" />
          )}
        </div>
      </Reveal>
      {STRING.map(({ delay, ...place }) => (
        <SilkLantern key={place.left} style={{ ...place, animationDelay: `${delay}s` }} className="hw-hang absolute" />
      ))}
      <div className="relative">
        <p className="mx-auto max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance">{guest ? `Gửi ${guest.name}` : tagline}</p>
        <Reveal isFirstScreen delay={0.3} effect="blur" className="mt-3">
          <h1 className="hw-display text-[calc(clamp(2.8rem,13.6cqw,4.6rem)*var(--hw-fit))] leading-[1.14] [text-shadow:0_0_30px_var(--hw-bg)]">
            <span className="block">{groomName}</span>
            <span className="block text-[0.5em] leading-[1.25] text-(--hw-accent)">&amp;</span>
            <span className="block">{brideName}</span>
          </h1>
        </Reveal>
        <Reveal isFirstScreen delay={0.55} effect="rise" className="mt-4 [text-shadow:0_0_14px_var(--hw-bg)]">
          <DateLine className="mx-auto max-w-[18rem]" />
          {astrologyBadge && <p className="mt-2 text-xs">{astrologyBadge}</p>}
        </Reveal>
      </div>
    </section>
  );
}

const RISING = [
  { x: -120, size: 46, delay: 0.25 },
  { x: 100, size: 58, delay: 0.1 },
  { x: -60, size: 34, delay: 0.45 },
  { x: 54, size: 30, delay: 0.55 },
  { x: 150, size: 38, delay: 0.4 },
  { x: -160, size: 32, delay: 0.6 },
];

function LanternOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName } = data.heroData;
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.45} className="bg-(--hw-bg)">
      <StarField className="absolute inset-0 h-full w-full" />
      <button
        type="button"
        onClick={onOpen}
        className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center px-8 text-center"
      >
        <span className="text-(--hw-muted)">Mời {guestName ?? "bạn"} thắp đèn cùng</span>
        <span className="hw-display mt-2 text-3xl leading-snug text-balance">
          {groomName} &amp; {brideName}
        </span>
        <span className="relative my-8 block w-28">
          <m.span
            aria-hidden="true"
            variants={{ closed: { scale: 0.6, opacity: 0.25 }, opening: { scale: 5, opacity: 1 } }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="hw-moonlight absolute -inset-10 rounded-full"
          />
          <m.span
            variants={{ closed: { y: 0 }, opening: { y: "-70vh" } }}
            transition={{ duration: 1.7, delay: 0.2, ease: [0.5, 0, 0.6, 1] }}
            className="relative block"
          >
            <SilkLantern className="hw-hang w-full" />
          </m.span>
          {RISING.map((lantern) => (
            <m.span
              key={lantern.x}
              aria-hidden="true"
              variants={{ closed: { y: "60vh", x: lantern.x, opacity: 0 }, opening: { y: "-80vh", x: lantern.x * 1.2, opacity: 1 } }}
              transition={{ duration: 1.7, delay: lantern.delay, ease: [0.4, 0, 0.6, 1] }}
              style={{ width: lantern.size, marginLeft: lantern.size / -2 }}
              className="absolute top-0 left-1/2 block"
            >
              <SilkLantern className="w-full" />
            </m.span>
          ))}
        </span>
        <m.span variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }} className="text-sm text-(--hw-accent)">
          Chạm để thắp đèn
        </m.span>
      </button>
    </OpeningCover>
  );
}

export default createFamily(RIVER_LANTERN_PRESETS, (variant) =>
  createKitTheme({
    variant,
    tone: COPY,
    Hero: () => <Hero frame={variant.frame} />,
    design: {
      ...DESIGN,
      art: {
        letter: (
          <>
            <SilkLantern className="hw-hang absolute -top-3 -left-3 w-20" />
            <SilkLantern style={{ animationDelay: "-1.6s" }} className="hw-hang absolute -top-4 right-1 w-14" />
          </>
        ),
        rsvp: <River className="absolute inset-0" />,
      },
    },
    signature: LanternOpening,
    waxClassName: "bg-(--hw-accent)",
    backdrop: <div className="hw-glow pointer-events-none absolute inset-0" />,
  }),
);
