import type { AmbientEffect, OpeningStyle, SectionId, WeddingContent } from "./schema";

/** How an invitation looks before the couple changes anything. Stored as `Theme.defaultConfig`. */
export interface ThemeDefaultConfig {
  colorPalette: WeddingContent["colorPalette"];
  fonts: WeddingContent["fonts"];
  openingStyle: OpeningStyle;
  ambientEffect: AmbientEffect;
  sectionOrder: SectionId[];
}

/**
 * What a theme is seeded with. Tier, tags and visibility can then be changed in /admin/themes, so at
 * run time read those from the database.
 */
export interface ThemeRegistryEntry {
  code: string;
  name: string;
  category: "ASTROLOGY" | "HIGH_ART" | "NGU_HANH";
  tier: "SIGNATURE" | "COUTURE";
  elements: string[];
  nguHanh: string[];
  styleTags: string[];
  defaultConfig: ThemeDefaultConfig;
}

const COUNTDOWN_FIRST: SectionId[] = [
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
const CEREMONY_FIRST: SectionId[] = [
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
const STORY_FIRST: SectionId[] = [
  "hero",
  "loveStory",
  "countdown",
  "eventInfo",
  "gallery",
  "rsvp",
  "guestbook",
  "weddingGift",
];

/** Every theme, in the order the catalog shows them. Its components are listed in `ThemeRenderer`. */
export const THEME_REGISTRY = {
  "seoul-lookbook-01": {
    code: "seoul-lookbook-01",
    name: "Nắng Sớm Seoul",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["AIR", "WATER"],
    nguHanh: ["KIM", "THUY"],
    styleTags: ["MINIMAL", "KOREAN"],
    defaultConfig: {
      colorPalette: {
        bg: "#FBF9F5",
        surface: "#FFFFFF",
        primary: "#33302C",
        accent: "#8A6A4F",
        text: "#2A2825",
        muted: "#6F6A63",
      },
      fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "royal-curtain-01": {
    code: "royal-curtain-01",
    name: "Song Hỷ Cát Tường",
    category: "NGU_HANH",
    tier: "SIGNATURE",
    elements: ["FIRE", "EARTH"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["TRADITIONAL", "NEO_TRADITIONAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#74121A",
        surface: "#861A22",
        primary: "#9E1B24",
        accent: "#F2CE7E",
        text: "#FFF6E4",
        muted: "#F0D3B4",
      },
      fonts: { display: "Dancing Script", body: "Be Vietnam Pro" },
      openingStyle: "CURTAIN",
      ambientEffect: "PETALS",
      sectionOrder: CEREMONY_FIRST,
    },
  },
  "quiet-luxury-01": {
    code: "quiet-luxury-01",
    name: "Dạ Tiệc Đen",
    category: "HIGH_ART",
    tier: "COUTURE",
    elements: ["EARTH", "AIR"],
    nguHanh: ["KIM", "THUY"],
    styleTags: ["LUXURY", "EDITORIAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#121213",
        surface: "#1D1D1F",
        primary: "#3A3734",
        accent: "#D9C08F",
        text: "#F5F2EC",
        muted: "#B1ABA1",
      },
      fonts: { display: "Prata", body: "Plus Jakarta Sans" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "SPARKLES",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "vintage-film-01": {
    code: "vintage-film-01",
    name: "Thước Phim 35mm",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["FIRE", "WATER"],
    nguHanh: ["HOA", "MOC"],
    styleTags: ["FILM", "VINTAGE"],
    defaultConfig: {
      colorPalette: {
        bg: "#F0E6D3",
        surface: "#FBF6EA",
        primary: "#2B211B",
        accent: "#9C4418",
        text: "#2E231B",
        muted: "#6B5744",
      },
      fonts: { display: "Playfair Display", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "FILM_GRAIN",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "newsprint-gazette-01": {
    code: "newsprint-gazette-01",
    name: "Báo Hỷ Thời Đại",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["AIR", "FIRE"],
    nguHanh: ["MOC", "THO"],
    styleTags: ["NEWSPRINT", "EDITORIAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#F4EFE3",
        surface: "#FBF8F0",
        primary: "#1D1A17",
        accent: "#97301F",
        text: "#1D1A17",
        muted: "#5F574B",
      },
      fonts: { display: "Playfair Display", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "NONE",
      sectionOrder: STORY_FIRST,
    },
  },
  "coastal-passport-01": {
    code: "coastal-passport-01",
    name: "Chuyến Bay Hạnh Phúc",
    category: "HIGH_ART",
    tier: "COUTURE",
    elements: ["WATER", "AIR"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["DESTINATION", "EXHIBITION"],
    defaultConfig: {
      colorPalette: {
        bg: "#E4EEF0",
        surface: "#FFFFFF",
        primary: "#0F4A5C",
        accent: "#B0432A",
        text: "#12303A",
        muted: "#4A636C",
      },
      fonts: { display: "Playfair Display", body: "Plus Jakarta Sans" },
      openingStyle: "ENVELOPE",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "zodiac-fire-01": {
    code: "zodiac-fire-01",
    name: "Solstice Flame — Ánh Dương Rực Rỡ",
    category: "ASTROLOGY",
    tier: "SIGNATURE",
    elements: ["FIRE", "AIR"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["EDITORIAL", "EXHIBITION"],
    defaultConfig: {
      colorPalette: {
        bg: "#1A120E",
        surface: "#261B15",
        primary: "#D97742",
        accent: "#F4C27F",
        text: "#FAF3EB",
        muted: "#C4A894",
      },
      fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "SPARKLES",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "zodiac-water-01": {
    code: "zodiac-water-01",
    name: "Lunar Tide — Giao Hưởng Ánh Trăng",
    category: "ASTROLOGY",
    tier: "SIGNATURE",
    elements: ["WATER", "EARTH"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["MINIMAL", "FILM"],
    defaultConfig: {
      colorPalette: {
        bg: "#0F1722",
        surface: "#162233",
        primary: "#7DA2C4",
        accent: "#DCE8F2",
        text: "#F4F8FC",
        muted: "#96AEC4",
      },
      fonts: { display: "Playfair Display", body: "Be Vietnam Pro" },
      openingStyle: "STAR_MAP",
      ambientEffect: "SPARKLES",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "editorial-vogue-01": {
    code: "editorial-vogue-01",
    name: "Atelier Blanc — Tạp Chí Haute Couture",
    category: "HIGH_ART",
    tier: "COUTURE",
    elements: ["AIR", "EARTH"],
    nguHanh: ["KIM", "THO"],
    styleTags: ["EDITORIAL", "MINIMAL", "FILM"],
    defaultConfig: {
      colorPalette: {
        bg: "#FAF8F5",
        surface: "#FFFFFF",
        primary: "#1C1917",
        accent: "#A68B6A",
        text: "#1C1917",
        muted: "#78716C",
      },
      fonts: { display: "Prata", body: "Plus Jakarta Sans" },
      openingStyle: "ENVELOPE",
      ambientEffect: "NONE",
      sectionOrder: STORY_FIRST,
    },
  },
  "neo-traditional-01": {
    code: "neo-traditional-01",
    name: "Son Sắt — Tân Cổ Điển Đông Dương",
    category: "NGU_HANH",
    tier: "SIGNATURE",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["HOA", "MOC", "THO", "KIM"],
    styleTags: ["NEO_TRADITIONAL", "EXHIBITION"],
    defaultConfig: {
      colorPalette: {
        bg: "#F8F2E7",
        surface: "#FFFDF8",
        primary: "#8B1E24",
        accent: "#C59B49",
        text: "#2C1810",
        muted: "#6E584B",
      },
      fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "PETALS",
      sectionOrder: CEREMONY_FIRST,
    },
  },
} satisfies Record<string, ThemeRegistryEntry>;

export type ThemeCode = keyof typeof THEME_REGISTRY;

export const DEFAULT_THEME_CODE: ThemeCode = "editorial-vogue-01";

/** The themes as a list, typed without their exact values. */
export const THEMES: ThemeRegistryEntry[] = Object.values(THEME_REGISTRY);

export function isThemeCode(code: string): code is ThemeCode {
  return Object.hasOwn(THEME_REGISTRY, code);
}

/** The code itself, or the default theme when the stored one no longer exists. */
export function toThemeCode(code: string): ThemeCode {
  return isThemeCode(code) ? code : DEFAULT_THEME_CODE;
}

/** The address of the theme's sample invitation: "demo-royal-curtain". */
export function getDemoSlug(code: string): string {
  return `demo-${code.replace(/-\d+$/, "")}`;
}
