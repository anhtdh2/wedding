import type { FlowerName } from "./shared/flowers";
import type { ToneName } from "./shared/tones";

export type SealMotif = "joy" | "ampersand" | "wreath" | "blank";

/** What every family understands. Each family adds its own choices, such as the shape of a frame. */
export interface ThemeVariantConfig {
  flower?: FlowerName;
  tone?: ToneName;
  /** What is pressed into the wax of the cover. */
  seal?: SealMotif;
}

export interface ArchVariant extends ThemeVariantConfig {
  flower: FlowerName;
  shape: "round" | "gothic" | "ogee" | "scallop" | "moon";
  names: "above" | "below";
  hasStars?: boolean;
  hasPearls?: boolean;
}

export interface BentoVariant extends ThemeVariantConfig {
  flower: FlowerName;
  layout: "stack" | "tower" | "center";
}

export interface SplitVariant extends ThemeVariantConfig {
  layout: "side" | "base" | "offset";
}

export interface LacquerVariant extends ThemeVariantConfig {
  flower: FlowerName;
  layout: "moon" | "altar" | "scroll";
}

export interface CrystalVariant extends ThemeVariantConfig {
  layout: "window" | "panel" | "halo";
  /** The lights that glow behind the glass. */
  lights: [string, string, string];
}

export interface TypeVariant extends ThemeVariantConfig {
  layout: "monogram" | "poster" | "script";
  art: "seal" | "leaves" | "flower";
}

export interface LetterVariant extends ThemeVariantConfig {
  flower: FlowerName;
  /** Color of the envelope and of the wax. */
  envelope: string;
  wax: string;
  hasPearls?: boolean;
}

export interface MirrorVariant extends ThemeVariantConfig {
  flower: FlowerName;
}

export interface FilmVariant extends ThemeVariantConfig {
  /** How the prints were developed. */
  print: "warm" | "cool" | "mono";
}

export interface LookbookVariant extends ThemeVariantConfig {
  light: "leaves" | "snow" | "petals";
}

export interface CurtainVariant extends ThemeVariantConfig {
  flower: FlowerName;
}

export interface GazetteVariant extends ThemeVariantConfig {
  masthead: string;
  edition: string;
  photo: "gray" | "sepia";
}

export interface PassportVariant extends ThemeVariantConfig {
  sky: "day" | "dusk" | "night";
}

export interface StorybookVariant extends ThemeVariantConfig {
  couple: "modern" | "traditional";
  scene: "cherry" | "maple" | "apricot" | "lotus" | "hydrangea" | "moon";
}

export interface CinemaVariant extends ThemeVariantConfig {
  /** The photo as a wide screen between black bars, or filling the page. */
  bars: "wide" | "full";
}

export interface PopUpVariant extends ThemeVariantConfig {
  flower: FlowerName;
  frame: "arch" | "round" | "card";
}

export interface KineticVariant extends ThemeVariantConfig {
  layout: "strip" | "pill";
}

export interface InkVariant extends ThemeVariantConfig {
  composition: "moon" | "scroll";
}

export interface OrbitVariant extends ThemeVariantConfig {
  /** Degrees the ring leans toward the guest. */
  tilt: number;
  hasStars?: boolean;
}

export interface VinylVariant extends ThemeVariantConfig {
  /** The record on a turntable, or by itself. */
  deck: "table" | "bare";
}

export interface LanternVariant extends ThemeVariantConfig {
  frame: "moon" | "lantern";
}
