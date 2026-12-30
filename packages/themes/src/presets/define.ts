import type { ThemeFamily } from "../families";
import type { AmbientEffect, OpeningStyle, SectionId, WeddingContent } from "../schema";
import type { ThemeVariantConfig } from "../variant";

/** How an invitation looks before the couple changes anything. Stored as `Theme.defaultConfig`. */
export interface ThemeDefaultConfig {
  colorPalette: WeddingContent["colorPalette"];
  fonts: WeddingContent["fonts"];
  openingStyle: OpeningStyle;
  ambientEffect: AmbientEffect;
  sectionOrder: SectionId[];
}

/** The main color a couple sees, for picking themes by color. */
export type ThemeColorTag = "CREAM" | "RED" | "BLUSH" | "BLUE" | "GREEN" | "BROWN" | "DARK" | "GOLD";

/**
 * What a theme is seeded with. Tier, tags and visibility can then be changed in /admin/themes, so at
 * run time read those from the database.
 */
export interface ThemeRegistryEntry<Variant extends ThemeVariantConfig = ThemeVariantConfig> {
  code: string;
  family: ThemeFamily;
  name: string;
  /** One line telling couples whether the theme is for them. */
  blurb: string;
  category: "ASTROLOGY" | "HIGH_ART" | "NGU_HANH";
  tier: "SIGNATURE" | "COUTURE";
  elements: string[];
  nguHanh: string[];
  styleTags: string[];
  colorTag: ThemeColorTag;
  defaultConfig: ThemeDefaultConfig;
  variant: Variant;
}

interface PresetInput<Variant> {
  name: string;
  blurb: string;
  category?: ThemeRegistryEntry["category"];
  tier?: ThemeRegistryEntry["tier"];
  elements: string[];
  nguHanh: string[];
  styleTags: string[];
  colorTag: ThemeColorTag;
  colors: [bg: string, surface: string, primary: string, accent: string, text: string, muted: string];
  fonts: [display: string, body: string];
  opening: OpeningStyle;
  ambient?: AmbientEffect;
  order?: SectionId[];
  variant: Variant;
}

export const COUNTDOWN_FIRST: SectionId[] = [
  "hero",
  "countdown",
  "loveStory",
  "eventInfo",
  "gallery",
  "rsvp",
  "guestbook",
  "weddingGift",
];

/** For formal cards: when and where comes before the couple's story. */
export const CEREMONY_FIRST: SectionId[] = [
  "hero",
  "countdown",
  "eventInfo",
  "loveStory",
  "gallery",
  "rsvp",
  "guestbook",
  "weddingGift",
];

/** For themes that read like a magazine or a newspaper. */
export const STORY_FIRST: SectionId[] = [
  "hero",
  "loveStory",
  "countdown",
  "eventInfo",
  "gallery",
  "rsvp",
  "guestbook",
  "weddingGift",
];

/** The themes of one family, from most typical to least: an unknown code of the family gets the first. */
export function definePresets<Variant extends ThemeVariantConfig>(family: ThemeFamily) {
  return <Code extends string>(
    presets: Record<Code, PresetInput<Variant>>,
  ): Record<Code, ThemeRegistryEntry<Variant>> => {
    const themes = {} as Record<Code, ThemeRegistryEntry<Variant>>;
    for (const [code, preset] of Object.entries(presets) as Array<[Code, PresetInput<Variant>]>) {
      const [bg, surface, primary, accent, text, muted] = preset.colors;
      const [display, body] = preset.fonts;
      themes[code] = {
        code,
        family,
        name: preset.name,
        blurb: preset.blurb,
        category: preset.category ?? "HIGH_ART",
        tier: preset.tier ?? "SIGNATURE",
        elements: preset.elements,
        nguHanh: preset.nguHanh,
        styleTags: preset.styleTags,
        colorTag: preset.colorTag,
        defaultConfig: {
          colorPalette: { bg, surface, primary, accent, text, muted },
          fonts: { display, body },
          openingStyle: preset.opening,
          ambientEffect: preset.ambient ?? "NONE",
          sectionOrder: preset.order ?? COUNTDOWN_FIRST,
        },
        variant: preset.variant,
      };
    }
    return themes;
  };
}
