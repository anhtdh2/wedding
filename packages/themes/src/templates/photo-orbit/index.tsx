"use client";

import * as React from "react";
import { m } from "framer-motion";
import { PHOTO_ORBIT_PRESETS } from "../../presets/photo-orbit";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/invitation-context";
import { DateLine, type KitDesign } from "../../shared/kit";
import { Letters, Reveal, useMotionLevel } from "../../shared/motion";
import { OpeningCover } from "../../shared/openings/OpeningCover";
import type { OpeningProps } from "../../shared/openings/types";
import { StarField } from "../../shared/StarField";
import { createKitTheme } from "../../shared/template";
import type { OrbitVariant } from "../../variant";

/** Vòng ảnh: the album turns in space around the two names, and a finger can spin it. */

const COPY = {
  letter: "Đi một vòng thật xa, rồi tụi mình vẫn về bên nhau",
  story: "Quỹ đạo của hai người",
  events: "Điểm hẹn",
  gallery: "Xoay một vòng",
  rsvp: "Bạn ở gần tụi mình nhé?",
  rsvpNote: "Báo một tiếng, tụi mình giữ cho bạn một chỗ trong vòng tròn này.",
  guestbook: "Gửi vào không gian",
  gift: "Quà từ nơi xa",
};

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display text-[clamp(2rem,9.6cqw,3rem)] leading-[1.25] text-balance",
  panel: "rounded-3xl border border-(--hw-accent)/35 bg-(--hw-surface)/70 px-6 py-9",
  photo: "rounded-2xl",
  button: "rounded-full bg-(--hw-accent) text-(--hw-bg)!",
  reveal: "tilt",
  countdown: "rings",
  story: "path",
  events: "doors",
  gallery: "coverflow",
  rsvpClassName: "",
};

const RING_SIZE = 9;

interface RingPhoto {
  url: string;
  index: number;
}

/** Enough photos to close the ring, starting over when the album is short. */
function useRingPhotos(): RingPhoto[] {
  const { gallery, heroData } = useInvitation().data;
  const photos = gallery.length > 0 ? gallery.map((image) => image.url) : heroData.coverImageUrl ? [heroData.coverImageUrl] : [];
  if (photos.length === 0) return [];
  return Array.from({ length: Math.max(RING_SIZE, photos.length) }, (_, index) => ({
    url: photos[index % photos.length]!,
    index: index % photos.length,
  }));
}

/** Photos on a turning ring. Dragging adds to the turn; a tap opens the photo. */
function Ring({ tilt, className = "" }: { tilt: number; className?: string }) {
  const { openPhoto, data } = useInvitation();
  const photos = useRingPhotos();
  const isMoving = useMotionLevel() === "full";
  const [turn, setTurn] = React.useState(0);
  const drag = React.useRef<{ x: number; turn: number; hasMoved: boolean } | null>(null);
  const step = 360 / photos.length;
  // The radius at which neighbors stand a small gap apart
  const radius = `calc(var(--w) * ${(0.56 / Math.tan(Math.PI / Math.max(photos.length, 3))).toFixed(3)})`;

  return (
    <div
      onPointerDown={(event) => {
        drag.current = { x: event.clientX, turn, hasMoved: false };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || event.buttons === 0) return;
        const distance = event.clientX - start.x;
        if (Math.abs(distance) > 6) start.hasMoved = true;
        if (start.hasMoved) setTurn(start.turn + distance * 0.45);
      }}
      className={`flex touch-pan-y items-center justify-center select-none [--w:min(32cqw,170px)] [perspective:1000px] ${className}`}
    >
      <div style={{ transform: `rotateX(${tilt}deg) rotateY(${turn}deg)` }} className="[transform-style:preserve-3d]">
        <div className={`relative h-[calc(var(--w)*1.36)] w-(--w) [transform-style:preserve-3d] ${isMoving ? "hw-orbit" : ""}`}>
          {photos.map((photo, position) => (
            <button
              key={position}
              type="button"
              // Each photo is offered once, however often it stands in the ring
              tabIndex={position === photo.index ? 0 : -1}
              aria-hidden={position !== photo.index}
              aria-label={`Xem ảnh ${photo.index + 1}`}
              onClick={() => !drag.current?.hasMoved && data.gallery.length > 0 && openPhoto(photo.index)}
              style={{ transform: `rotateY(${position * step}deg) translateZ(${radius})` }}
              className="absolute inset-0 cursor-grab overflow-hidden rounded-xl bg-(--hw-surface) shadow-[0_14px_40px_-10px_rgb(0_0_0/0.6)] active:cursor-grabbing"
            >
              <img src={photo.url} alt="" draggable={false} className="h-full w-full object-cover" />
              <span aria-hidden="true" className="absolute inset-0 rounded-xl ring-1 ring-white/25 ring-inset" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hero({ tilt }: { tilt: number }) {
  const { data, guest } = useInvitation();
  const { groomName, brideName, tagline, astrologyBadge } = data.heroData;
  return (
    <section className="relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden pt-[calc(var(--hw-screen)*0.08)] pb-9 text-center">
      <p className="relative z-10 max-w-[min(30ch,calc(100cqw-8rem))] px-6 text-sm leading-relaxed text-balance text-(--hw-muted)">
        {guest ? `Gửi ${guest.name}` : tagline}
      </p>
      <Reveal isFirstScreen delay={0.2} effect="zoom" className="w-full">
        <Ring tilt={tilt} className="h-[calc(var(--hw-screen)*0.46)]" />
      </Reveal>
      <div className="relative z-10 px-6">
        <h1 className="hw-display text-[calc(clamp(2.7rem,13.2cqw,4.5rem)*var(--hw-fit))] leading-[1.1]">
          <Letters text={groomName} delay={0.5} className="block" />
          <span className="block text-[0.5em] leading-[1.3] text-(--hw-accent)">&amp;</span>
          <Letters text={brideName} delay={0.9} className="block" />
        </h1>
        <Reveal isFirstScreen delay={1.1} effect="rise" className="mt-5">
          <DateLine className="mx-auto max-w-[18rem]" />
          {astrologyBadge && <p className="mt-3 text-xs text-(--hw-muted)">{astrologyBadge}</p>}
        </Reveal>
      </div>
    </section>
  );
}

function Gallery() {
  const { gallery } = useInvitation().data;
  if (gallery.length === 0) return null;
  return (
    <section className="overflow-clip py-20 text-center">
      <h2 className={`px-7 ${DESIGN.heading}`}>{COPY.gallery}</h2>
      <p className="mt-3 text-sm text-(--hw-muted)">Vuốt ngang để xoay, chạm để xem ảnh</p>
      <Ring tilt={-12} className="h-[calc(var(--hw-screen)*0.52)] [--w:min(40cqw,200px)]!" />
    </section>
  );
}

const SCATTER = [
  { x: -120, y: -210, turn: -18 },
  { x: 110, y: -180, turn: 14 },
  { x: -135, y: 40, turn: 10 },
  { x: 130, y: 70, turn: -12 },
  { x: -70, y: 230, turn: -8 },
  { x: 95, y: 240, turn: 16 },
];

/** Loose photos float in the dark; a tap calls them together. */
function GatherOpening({ data, guestName, isOpening, motionLevel, onOpen }: OpeningProps) {
  const { groomName, brideName, coverImageUrl } = data.heroData;
  const photos = data.gallery.length > 0 ? data.gallery.map((image) => image.thumbUrl ?? image.url) : coverImageUrl ? [coverImageUrl] : [];
  return (
    <OpeningCover isOpening={isOpening} motionLevel={motionLevel} holdSeconds={1.1} className="bg-(--hw-bg)">
      <StarField className="absolute inset-0 h-full w-full" />
      <button type="button" onClick={onOpen} className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center text-center">
        {photos.length > 0 &&
          SCATTER.map((place, index) => (
            <m.span
              key={index}
              aria-hidden="true"
              variants={{
                closed: { x: place.x, y: place.y, rotate: place.turn, scale: 1, opacity: 0.85 },
                opening: { x: 0, y: 0, rotate: place.turn + 200, scale: 0.1, opacity: 0 },
              }}
              transition={{ duration: 1.05, delay: index * 0.04, ease: [0.6, 0, 0.3, 1] }}
              className="absolute block w-24"
            >
              <img
                src={photos[index % photos.length]}
                alt=""
                style={{ animationDelay: `${index * -1.3}s` }}
                className="hw-float aspect-[3/4] w-full rounded-lg object-cover shadow-2xl"
              />
            </m.span>
          ))}
        <m.span
          variants={{ closed: { scale: 1, opacity: 1 }, opening: { scale: 1.6, opacity: 0 } }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="relative flex h-60 w-60 flex-col items-center justify-center rounded-full border border-(--hw-accent)/50 bg-(--hw-bg)/85 px-6"
        >
          <span className="text-sm text-(--hw-muted)">Mời {guestName ?? "bạn"}</span>
          <span className="hw-display mt-2 text-2xl leading-snug text-balance">
            {groomName} &amp; {brideName}
          </span>
          <span className="mt-4 text-sm text-(--hw-accent)">Chạm để gom ảnh lại</span>
        </m.span>
      </button>
    </OpeningCover>
  );
}

function createOrbitTheme(variant: OrbitVariant) {
  return createKitTheme({
    variant,
    tone: COPY,
    Hero: () => <Hero tilt={variant.tilt} />,
    design: DESIGN,
    sections: { gallery: Gallery },
    signature: GatherOpening,
    waxClassName: "bg-(--hw-accent)",
    backdrop: variant.hasStars ? (
      <StarField className="fixed inset-0 h-full w-full opacity-80" />
    ) : (
      <div className="hw-glow pointer-events-none fixed inset-0" />
    ),
  });
}

export default createFamily(PHOTO_ORBIT_PRESETS, createOrbitTheme);
