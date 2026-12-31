"use client";

import * as React from "react";
import type { SectionId } from "../schema";
import type { WeddingThemeProps } from "../types";
import type { ThemeVariantConfig } from "../variant";
import { InvitationShell } from "./InvitationShell";
import { createKitSections, type KitDesign } from "./kit";
import type { EnvelopeDesign } from "./openings/EnvelopeOpening";
import type { OpeningProps } from "./openings/types";
import { Seal } from "./Seal";
import { TONES, type InvitationCopy, type ToneName } from "./tones";

const PAPER = <div className="hw-paper pointer-events-none absolute inset-0" />;

/** Most templates: a hero of their own, the kit for the rest, a seal on the cover. */
export function createKitTheme({
  variant,
  tone,
  Hero,
  design,
  sections,
  backdrop = PAPER,
  door = PAPER,
  waxClassName,
  envelope,
  signature,
}: {
  variant: ThemeVariantConfig;
  /** How the family speaks unless a variant says otherwise: a shared tone, or words of its own. */
  tone: ToneName | InvitationCopy;
  Hero: React.ComponentType;
  design: Omit<KitDesign, "copy">;
  /** Sections a family draws itself instead of taking them from the kit. */
  sections?: Partial<Record<SectionId, React.ComponentType>>;
  backdrop?: React.ReactNode;
  door?: React.ReactNode;
  waxClassName?: string;
  envelope?: EnvelopeDesign;
  signature?: React.ComponentType<OpeningProps>;
}): React.ComponentType<WeddingThemeProps> {
  const words = variant.tone ?? tone;
  const allSections = {
    ...createKitSections(Hero, { ...design, copy: typeof words === "string" ? TONES[words] : words }),
    ...sections,
  };
  const seal = {
    art: <Seal motif={variant.seal ?? "wreath"} waxClassName={waxClassName} />,
    doorArt: door,
  };
  return function KitTheme(props: WeddingThemeProps) {
    return (
      <InvitationShell
        {...props}
        sections={allSections}
        seal={seal}
        envelope={envelope}
        signature={signature}
        reveal={design.reveal}
        backdrop={backdrop}
      />
    );
  };
}
