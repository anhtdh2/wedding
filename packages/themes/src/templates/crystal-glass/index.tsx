"use client";

import * as React from "react";
import { CRYSTAL_GLASS_PRESETS } from "../../presets/crystal-glass";
import { createFamily } from "../../shared/family";
import { useInvitation } from "../../shared/InvitationShell";
import { CoverPhoto, DateLine, ScrollCue, type KitDesign } from "../../shared/kit";
import { Reveal } from "../../shared/motion";
import { createKitTheme } from "../../shared/template";
import type { CrystalVariant } from "../../variant";

/** Pha lê: panes of frosted glass, edged in metal, over lights that move as slowly as candles. */

const DESIGN: Omit<KitDesign, "copy"> = {
  heading: "hw-display hw-metal text-[clamp(2.2rem,10.4cqw,3.3rem)] leading-[1.28] font-light text-balance",
  panel: "hw-crystal rounded-[1.6rem] px-6 py-10",
  photo: "rounded-[1.4rem]",
  button: "rounded-full border border-(--hw-accent) bg-(--hw-primary) text-(--hw-on-primary)",
  reveal: "blur",
  countdown: "rings",
  story: "scenes",
  events: "cards",
  gallery: "reel",
  rsvpClassName: "",
};

function createCrystalTheme(variant: CrystalVariant) {
  const { layout, lights } = variant;
  const [first, second, third] = lights;

  function Hero() {
    const { data, guest } = useInvitation();
    const { groomName, brideName, coverImageUrl, tagline, astrologyBadge } = data.heroData;
    const line = (
      <p className="mx-auto max-w-[32ch] text-sm leading-relaxed text-balance text-(--hw-muted)">
        {guest ? `Kính mời ${guest.name}` : tagline}
      </p>
    );
    const title = (
      <h1 className="hw-display hw-metal text-[calc(clamp(2.6rem,12.4cqw,4.1rem)*var(--hw-fit))] leading-[1.18] font-light">
        <span className="block">{groomName}</span>
        <span className="-my-[0.18em] block text-[0.5em]">&amp;</span>
        <span className="block">{brideName}</span>
      </h1>
    );
    const badge = astrologyBadge && <p className="mt-2 text-xs text-(--hw-muted)">{astrologyBadge}</p>;

    // A tall pane with the photo behind it, and the names on the glass
    if (layout === "window") {
      return (
        <section className="relative flex min-h-(--hw-screen) flex-col justify-end overflow-hidden px-4 pt-4 pb-7 text-center">
          <Reveal isFirstScreen className="absolute inset-x-4 top-4 h-[calc(var(--hw-screen)*0.68)]">
            {coverImageUrl ? (
              <CoverPhoto className="h-full w-full rounded-[1.8rem] object-[50%_26%]" />
            ) : (
              <div className="hw-crystal h-full rounded-[1.8rem]" />
            )}
            <span className="absolute inset-0 rounded-[1.8rem] ring-1 ring-(--hw-accent)/50 ring-inset" />
          </Reveal>
          <Reveal isFirstScreen delay={0.2} className="hw-crystal mx-2.5 rounded-[1.6rem] px-5 pt-6 pb-6">
            {title}
            <DateLine className="mx-auto mt-4 w-[17.5rem] max-w-full" />
            <div className="mt-3">{line}</div>
            {badge}
          </Reveal>
        </section>
      );
    }

    // The photo set into the glass itself, with a wide bevel
    if (layout === "panel") {
      return (
        <section className="relative flex min-h-(--hw-screen) flex-col justify-center overflow-hidden px-5 py-7 text-center">
          <Reveal isFirstScreen className="hw-crystal flex min-h-[calc(var(--hw-screen)-3.5rem)] flex-col justify-between rounded-[2.2rem] px-5 pt-7 pb-7">
            {line}
            {coverImageUrl && (
              <div className="relative mt-5 h-[calc(var(--hw-screen)*0.43)]">
                <CoverPhoto className="h-full w-full rounded-[1.4rem] object-[50%_26%]" />
                <span className="absolute -inset-1.5 rounded-[1.75rem] border border-(--hw-accent)/45" />
              </div>
            )}
            <div className="mt-5">{title}</div>
            <DateLine className="mx-auto mt-4 w-[17.5rem] max-w-full" />
            {badge}
          </Reveal>
        </section>
      );
    }

    // A round of crystal: rings of metal and glass, one inside the other
    return (
      <section className="relative flex min-h-(--hw-screen) flex-col items-center justify-between overflow-hidden px-6 pt-10 pb-7 text-center">
        {line}
        <Reveal isFirstScreen className="relative my-6 aspect-square w-[min(78cqw,calc(var(--hw-screen)*0.4))]">
          <span className="hw-crystal absolute! inset-0 rounded-full" />
          <span className="absolute inset-[3.5%] rounded-full border border-(--hw-accent)/70" />
          {coverImageUrl && (
            <CoverPhoto className="absolute inset-[7%] h-[86%] w-[86%] rounded-full object-[50%_22%]" />
          )}
          <span className="hw-spin absolute -inset-[4%] rounded-full border border-dashed border-(--hw-accent)/45" />
        </Reveal>
        <Reveal isFirstScreen delay={0.2} className="w-full">
          {title}
          <DateLine className="mx-auto mt-4 w-[17.5rem] max-w-full" />
          {badge}
          <ScrollCue className="mt-4 text-(--hw-accent)" />
        </Reveal>
      </section>
    );
  }

  const glow = (
    <div
      style={{ "--hw-light-1": first, "--hw-light-2": second, "--hw-light-3": third } as React.CSSProperties}
      className="pointer-events-none absolute inset-0"
    >
      {/* Stays with the screen, so every pane has light behind it */}
      <div className="sticky top-0 h-(--hw-view) overflow-hidden">
        <div className="hw-lights absolute -inset-[12%]" />
      </div>
    </div>
  );
  return createKitTheme({ variant, tone: "gala", Hero, design: DESIGN, backdrop: glow, door: glow, waxClassName: "bg-(--hw-accent)" });
}

export default createFamily(CRYSTAL_GLASS_PRESETS, createCrystalTheme);
