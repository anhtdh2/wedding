"use client";

import * as React from "react";
import { m } from "framer-motion";
import { POP_UP_PRESETS } from "../../presets/pop-up";
import { createFamily } from "../../shared/family";
import { Flower } from "../../shared/Flower";
import { useInvitation } from "../../shared/invitation-context";
import { CoverPhoto, DateLine, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { CoupleNames, GuestGreeting, OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { PhotoButton } from "../../shared/parts";
import { createKitTheme } from "../../shared/template";
import type { PopUpVariant } from "../../variant";

/** Thiệp nổi: a folded card. Open it, and paper hills, flowers and the couple stand up from the crease. */

const COPY = {
  letter: "Mở thiệp ra là thấy tụi mình, đứng đợi bạn tới",
  story: "Từng lớp giấy",
  events: "Mời bạn tới đây",
  gallery: "Góc ảnh dựng",
  rsvp: "Bạn đứng cạnh tụi mình nhé?",
  rsvpNote: "Báo một tiếng, tụi mình cắt thêm một chỗ cho bạn.",
  guestbook: "Viết vào mặt sau thiệp",
  gift: "Quà kẹp trong thiệp",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2.1rem,10cqw,3.1rem)] leading-[1.25] text-balance",
  panel: "hw-paper rounded-xl bg-(--hw-surface) px-6 py-9 shadow-[0_2px_0_rgb(0_0_0/0.08),0_26px_34px_-24px_rgb(0_0_0/0.55)]",
  photo: "rounded-lg border-8 border-(--hw-surface) shadow-[0_18px_28px_-16px_rgb(0_0_0/0.5)]",
  button: "rounded-full bg-(--hw-primary) text-(--hw-on-primary) shadow-[0_5px_0_rgb(0_0_0/0.25)]",
  reveal: "unfold",
  countdown: "flip",
  story: "overlap",
  events: "cards",
  gallery: "coverflow",
  rsvpClassName: "hw-paper hw-tint-strong",
};

const HILLS = [
  { path: "M0 60C40 30 70 26 110 44S180 62 200 34V120H0Z", className: "text-[color-mix(in_srgb,var(--hw-accent)_34%,var(--hw-bg))]", depth: 0 },
  { path: "M0 70C30 52 64 74 100 62S166 40 200 66V120H0Z", className: "text-[color-mix(in_srgb,var(--hw-accent)_66%,var(--hw-bg))]", depth: 1 },
  { path: "M0 92C44 74 78 96 118 84S176 78 200 90V120H0Z", className: "text-(--hw-primary)", depth: 2 },
];

/** One sheet of cut paper that stands up out of the fold. */
function Sheet({ order, className = "", children }: { order: number; className?: string; children: React.ReactNode }) {
  return (
    <div style={{ animationDelay: `${0.25 + order * 0.22}s` }} className={`hw-stand absolute ${className}`}>
      {children}
    </div>
  );
}

function Hero({ variant }: { variant: PopUpVariant }) {
  const { data, guest } = useInvitation();
  const { groomName, brideName, tagline, coverImageUrl, astrologyBadge } = data.heroData;
  return (
    <section className="hw-paper relative flex min-h-(--hw-screen) flex-col overflow-hidden bg-(--hw-bg)">
      <Reveal isFirstScreen effect="rise" className="relative z-10 px-6 pt-[calc(var(--hw-screen)*0.07)] text-center">
        <p className="mx-auto max-w-[min(30ch,calc(100cqw-8rem))] text-sm leading-relaxed text-balance text-(--hw-muted)">
          {guest ? `Gửi ${guest.name}` : tagline}
        </p>
        <h1 className="hw-display mt-3 text-[calc(clamp(2.5rem,12.4cqw,4.2rem)*var(--hw-fit))] leading-[1.12] text-(--hw-primary)">
          <span className="block">{groomName}</span>
          <span className="block text-[0.55em] leading-[1.2] text-(--hw-accent)">&amp;</span>
          <span className="block">{brideName}</span>
        </h1>
      </Reveal>
      <div className="relative mt-4 min-h-[20rem] flex-1 [perspective:1000px]">
        <Sheet order={0} className="inset-x-[-6%] bottom-[24%] h-[52%] drop-shadow-[0_8px_8px_rgb(0_0_0/0.18)]">
          <svg aria-hidden="true" viewBox="0 0 200 120" preserveAspectRatio="none" className={`h-full w-full ${HILLS[0]!.className}`}>
            <path d={HILLS[0]!.path} fill="currentColor" />
          </svg>
        </Sheet>
        <Sheet order={1} className="inset-x-[19%] top-[2%] bottom-[17%]">
          <div
            className={`h-full w-full overflow-hidden border-[7px] border-(--hw-surface) bg-(--hw-surface) shadow-[0_24px_30px_-14px_rgb(0_0_0/0.55)] ${variant.frame === "arch" ? "rounded-t-full" : variant.frame === "round" ? "rounded-[50%]" : "rounded-lg"}`}
          >
            {coverImageUrl ? (
              <CoverPhoto className={`h-full w-full object-[50%_25%] ${variant.frame === "arch" ? "rounded-t-full" : variant.frame === "round" ? "rounded-[50%]" : ""}`} />
            ) : (
              <div className="hw-tint-strong h-full w-full" />
            )}
          </div>
        </Sheet>
        {HILLS.slice(1).map((hill) => (
          <Sheet
            key={hill.path}
            order={hill.depth + 1}
            className={`inset-x-[-4%] drop-shadow-[0_-3px_5px_rgb(0_0_0/0.22)] ${hill.depth === 1 ? "bottom-[8%] h-[30%]" : "bottom-0 h-[27%]"}`}
          >
            <svg aria-hidden="true" viewBox="0 30 200 90" preserveAspectRatio="none" className={`h-full w-full ${hill.className}`}>
              <path d={hill.path} fill="currentColor" />
            </svg>
          </Sheet>
        ))}
        <Sheet order={4} className="inset-0">
          <Flower name={variant.flower} className="-bottom-[2%] -left-[16%] w-[52%] drop-shadow-[0_10px_10px_rgb(0_0_0/0.35)]" />
          <Flower name={variant.flower} isMirrored className="-right-[18%] bottom-[2%] w-[46%] drop-shadow-[0_10px_10px_rgb(0_0_0/0.35)]" />
        </Sheet>
      </div>
      <div className="relative z-10 bg-(--hw-primary) px-6 pt-1 pb-8 text-center text-(--hw-on-primary)">
        <DateLine className="mx-auto max-w-[19rem]" />
        {astrologyBadge && <p className="mt-2 text-xs opacity-85">{astrologyBadge}</p>}
      </div>
    </section>
  );
}

/** The card itself: its cover swings open on the spine. */
function CardOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.35} className="hw-paper hw-tint-strong">
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-7 [perspective:1500px]"
      >
        <m.span
          variants={{ closed: { scale: 1, x: "0%" }, opening: { scale: 1.9, x: "24%" } }}
          transition={{ duration: 1.5, ease: [0.5, 0, 0.2, 1] }}
          className="relative block aspect-[3/4] w-[min(300px,76%)] [transform-style:preserve-3d]"
        >
          <span className="hw-paper absolute inset-0 rounded-md bg-(--hw-surface) shadow-2xl" />
          <m.span
            variants={{ closed: { rotateY: -9 }, opening: { rotateY: -164 } }}
            transition={{ duration: 1.3, ease: [0.5, 0, 0.2, 1] }}
            className="hw-paper absolute inset-0 flex origin-left flex-col items-center justify-center rounded-md bg-(--hw-primary) px-6 text-center text-(--hw-on-primary) shadow-xl [backface-visibility:hidden]"
          >
            <span className="absolute inset-3 rounded border border-current/40" />
            <GuestGreeting guestName={guestName} labelClassName="opacity-85" />
            <span aria-hidden="true" className="my-5 h-px w-12 bg-current/60" />
            <CoupleNames data={data} ampersandClassName="" className="text-xl leading-snug" />
          </m.span>
        </m.span>
        <m.span variants={{ closed: { opacity: 1 }, opening: { opacity: 0 } }} className="text-sm">
          Chạm để mở thiệp ra
        </m.span>
      </button>
    </OpeningCover>
  );
}

/** Photos on paper stands, set at an angle to each other like a folding screen. */
function FoldingScreen() {
  const { gallery } = useInvitation().data;
  if (gallery.length === 0) return null;
  return (
    <section className="hw-paper relative overflow-clip py-20">
      <h2 className={`px-7 text-center ${DESIGN.heading}`}>{COPY.gallery}</h2>
      <div className="mt-12 space-y-10 px-8 [perspective:900px]">
        {gallery.map((image, index) => (
          <div key={image.id} className={index % 2 ? "hw-fold-right pl-[14%]" : "hw-fold-left pr-[14%]"}>
            <PhotoButton image={image} index={index} isLarge className={`w-full ${DESIGN.photo}`} />
            {image.caption && <p className="hw-display mt-3 text-center text-lg">{image.caption}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

const SECTIONS = { gallery: FoldingScreen };

export default createFamily(POP_UP_PRESETS, (variant) =>
  createKitTheme({
    variant,
    tone: COPY,
    Hero: () => <Hero variant={variant} />,
    design: DESIGN,
    sections: SECTIONS,
    signature: CardOpening,
    waxClassName: "bg-(--hw-accent)",
  }),
);
