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

/** Every theme, in the order they were made. Its components are listed in `ThemeRenderer`. */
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
      fonts: { display: "Pinyon Script", body: "Be Vietnam Pro" },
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
      fonts: { display: "Noto Serif Display", body: "Plus Jakarta Sans" },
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
      fonts: { display: "Noto Serif Display", body: "Plus Jakarta Sans" },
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
  "letter-ivory-01": {
    code: "letter-ivory-01",
    name: "Thư Lan Trắng",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["AIR", "EARTH"],
    nguHanh: ["KIM", "THO"],
    styleTags: ["ROMANTIC", "LUXURY"],
    defaultConfig: {
      colorPalette: {
        bg: "#F7F2E8",
        surface: "#FFFDF8",
        primary: "#7A5C33",
        accent: "#9A7540",
        text: "#3A2E20",
        muted: "#736350",
      },
      fonts: { display: "Pinyon Script", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "NONE",
      sectionOrder: CEREMONY_FIRST,
    },
  },
  "letter-blush-01": {
    code: "letter-blush-01",
    name: "Thư Mẫu Đơn Hồng",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["WATER", "AIR"],
    nguHanh: ["HOA", "KIM"],
    styleTags: ["ROMANTIC", "KOREAN"],
    defaultConfig: {
      colorPalette: {
        bg: "#FBF1EF",
        surface: "#FFFAF8",
        primary: "#A04A5B",
        accent: "#B0586A",
        text: "#43272B",
        muted: "#7D5E61",
      },
      fonts: { display: "Pinyon Script", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "PETALS",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "letter-sage-01": {
    code: "letter-sage-01",
    name: "Thư Khuynh Diệp",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["EARTH", "AIR"],
    nguHanh: ["MOC", "THO"],
    styleTags: ["ROMANTIC", "MINIMAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#F1F3EB",
        surface: "#FBFCF7",
        primary: "#4B6350",
        accent: "#87703A",
        text: "#26332A",
        muted: "#5C6A5D",
      },
      fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans" },
      openingStyle: "ENVELOPE",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "letter-navy-01": {
    code: "letter-navy-01",
    name: "Thư Lan Đêm Xanh",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["WATER", "AIR"],
    nguHanh: ["THUY", "KIM"],
    styleTags: ["ROMANTIC", "LUXURY"],
    defaultConfig: {
      colorPalette: {
        bg: "#F0F2F5",
        surface: "#FFFFFF",
        primary: "#2C4463",
        accent: "#8E6E34",
        text: "#1E2C3F",
        muted: "#586575",
      },
      fonts: { display: "Noto Serif Display", body: "Plus Jakarta Sans" },
      openingStyle: "ENVELOPE",
      ambientEffect: "NONE",
      sectionOrder: CEREMONY_FIRST,
    },
  },
  "letter-burgundy-01": {
    code: "letter-burgundy-01",
    name: "Thư Rượu Vang",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["FIRE", "EARTH"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["ROMANTIC", "TRADITIONAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#FAF3EE",
        surface: "#FFFCF8",
        primary: "#7A1626",
        accent: "#A23842",
        text: "#3B1519",
        muted: "#785957",
      },
      fonts: { display: "Pinyon Script", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "PETALS",
      sectionOrder: CEREMONY_FIRST,
    },
  },
  "letter-cocoa-01": {
    code: "letter-cocoa-01",
    name: "Thư Ca Cao",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["THO", "KIM"],
    styleTags: ["ROMANTIC", "VINTAGE"],
    defaultConfig: {
      colorPalette: {
        bg: "#F4ECE3",
        surface: "#FDF9F4",
        primary: "#5B4034",
        accent: "#946540",
        text: "#35251D",
        muted: "#725D4C",
      },
      fonts: { display: "Noto Serif Display", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "veil-ocean-01": {
    code: "veil-ocean-01",
    name: "Màn Sương Biển",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["WATER", "AIR"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["KOREAN", "EDITORIAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#F3F6FA",
        surface: "#FFFFFF",
        primary: "#1F3A6B",
        accent: "#3F639E",
        text: "#17233B",
        muted: "#53627C",
      },
      fonts: { display: "Noto Serif Display", body: "Plus Jakarta Sans" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "veil-forest-01": {
    code: "veil-forest-01",
    name: "Màn Sương Rừng",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["EARTH", "WATER"],
    nguHanh: ["MOC", "THUY"],
    styleTags: ["KOREAN", "DESTINATION"],
    defaultConfig: {
      colorPalette: {
        bg: "#F3F5EF",
        surface: "#FFFFFF",
        primary: "#24442F",
        accent: "#5E7A4B",
        text: "#1B2B20",
        muted: "#546354",
      },
      fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "veil-mocha-01": {
    code: "veil-mocha-01",
    name: "Màn Sương Nâu",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["EARTH", "AIR"],
    nguHanh: ["THO", "KIM"],
    styleTags: ["KOREAN", "FILM"],
    defaultConfig: {
      colorPalette: {
        bg: "#F7F2EC",
        surface: "#FFFFFF",
        primary: "#4A3325",
        accent: "#94694A",
        text: "#2F2119",
        muted: "#705C4E",
      },
      fonts: { display: "Noto Serif Display", body: "Be Vietnam Pro" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "veil-garnet-01": {
    code: "veil-garnet-01",
    name: "Màn Sương Lựu",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["FIRE", "AIR"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["KOREAN", "NEO_TRADITIONAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#FAF4F1",
        surface: "#FFFFFF",
        primary: "#6E1722",
        accent: "#A33A3E",
        text: "#35151A",
        muted: "#775A59",
      },
      fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "NONE",
      sectionOrder: CEREMONY_FIRST,
    },
  },
  "antique-mirror-01": {
    code: "antique-mirror-01",
    name: "Gương Xưa",
    category: "HIGH_ART",
    tier: "COUTURE",
    elements: ["EARTH", "WATER"],
    nguHanh: ["KIM", "THO"],
    styleTags: ["VINTAGE", "LUXURY", "ROMANTIC"],
    defaultConfig: {
      colorPalette: {
        bg: "#F1EADF",
        surface: "#FBF7EF",
        primary: "#5A4632",
        accent: "#8A6736",
        text: "#33281D",
        muted: "#6B5B49",
      },
      fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
      openingStyle: "MIRROR",
      ambientEffect: "NONE",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "golden-joy-01": {
    code: "golden-joy-01",
    name: "Song Hỷ Vàng",
    category: "NGU_HANH",
    tier: "SIGNATURE",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["THO", "KIM", "HOA"],
    styleTags: ["TRADITIONAL", "NEO_TRADITIONAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#FBF5E6",
        surface: "#FFFDF6",
        primary: "#8F1D22",
        accent: "#9A7328",
        text: "#3A2A14",
        muted: "#74613C",
      },
      fonts: { display: "Pinyon Script", body: "Be Vietnam Pro" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "PETALS",
      sectionOrder: CEREMONY_FIRST,
    },
  },
  "storybook-sakura-01": {
    code: "storybook-sakura-01",
    name: "Đôi Mình Dưới Tán Đào",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["FIRE", "AIR"],
    nguHanh: ["HOA", "MOC"],
    styleTags: ["ILLUSTRATED", "ROMANTIC"],
    defaultConfig: {
      colorPalette: {
        bg: "#8E1F2B",
        surface: "#7A1823",
        primary: "#FBE3D6",
        accent: "#FFC9C4",
        text: "#FFF6EE",
        muted: "#F6D3CB",
      },
      fonts: { display: "Playfair Display", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "PETALS",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "storybook-maple-01": {
    code: "storybook-maple-01",
    name: "Đôi Mình Mùa Lá Đỏ",
    category: "HIGH_ART",
    tier: "SIGNATURE",
    elements: ["FIRE", "EARTH"],
    nguHanh: ["THO", "HOA"],
    styleTags: ["ILLUSTRATED", "KOREAN"],
    defaultConfig: {
      colorPalette: {
        bg: "#FBF3E4",
        surface: "#FFFBF2",
        primary: "#8A3518",
        accent: "#B0521D",
        text: "#3D2314",
        muted: "#775D49",
      },
      fonts: { display: "Playfair Display", body: "Be Vietnam Pro" },
      openingStyle: "ENVELOPE",
      ambientEffect: "PETALS",
      sectionOrder: COUNTDOWN_FIRST,
    },
  },
  "storybook-lotus-01": {
    code: "storybook-lotus-01",
    name: "Đôi Mình Bên Đầm Sen",
    category: "NGU_HANH",
    tier: "SIGNATURE",
    elements: ["WATER", "EARTH"],
    nguHanh: ["HOA", "MOC"],
    styleTags: ["ILLUSTRATED", "TRADITIONAL"],
    defaultConfig: {
      colorPalette: {
        bg: "#F6EEDF",
        surface: "#FFFBF3",
        primary: "#9E1F28",
        accent: "#A8324A",
        text: "#35201B",
        muted: "#705A4D",
      },
      fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
      openingStyle: "WAX_SEAL",
      ambientEffect: "NONE",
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
