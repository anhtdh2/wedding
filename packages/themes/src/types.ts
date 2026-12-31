import type * as React from "react";
import type { WeddingContent } from "./schema";

export interface PublicWishItem {
  id: string;
  guestName: string;
  message: string;
  createdAt: string;
}

export interface WeddingThemeProps {
  data: WeddingContent;
  guest?: {
    name: string;
    code: string;
  };
  slug?: string;
  isPreview?: boolean;
  isDraft?: boolean;
  /** Start on the closed cover even in preview, to show the opening effect. */
  showOpening?: boolean;
  wishes?: PublicWishItem[];
}

const NOTO_DISPLAY_STACK =
  'var(--font-noto-display), "Noto Serif Display", "Playfair Display", Georgia, serif';
const PINYON_STACK = 'var(--font-pinyon), "Pinyon Script", cursive';

/**
 * Handwriting is drawn small beside other faces, each face by its own amount: `size` brings its lowercase
 * letters up (a `font-size-adjust`).
 */
const SCRIPT_FONTS: Record<string, { stack: string; size: string }> = {
  "Great Vibes": { stack: 'var(--font-great-vibes), "Great Vibes", cursive', size: "0.39" },
  "Alex Brush": { stack: 'var(--font-alex-brush), "Alex Brush", cursive', size: "0.4" },
  WindSong: { stack: 'var(--font-windsong), WindSong, cursive', size: "0.27" },
  "Ms Madi": { stack: 'var(--font-ms-madi), "Ms Madi", cursive', size: "0.44" },
  "Pinyon Script": { stack: PINYON_STACK, size: "0.36" },
  "Dancing Script": { stack: PINYON_STACK, size: "0.36" },
};

const FONT_VAR_MAP: Record<string, string> = {
  "Cormorant Garamond": 'var(--font-cormorant), "Cormorant Garamond", Georgia, serif',
  "Playfair Display": 'var(--font-playfair), "Playfair Display", Georgia, serif',
  "Noto Serif Display": NOTO_DISPLAY_STACK,
  Fraunces: 'var(--font-fraunces), Fraunces, Georgia, serif',
  Lora: 'var(--font-lora), Lora, Georgia, serif',
  Inter: 'var(--font-inter), Inter, system-ui, sans-serif',
  Anton: 'var(--font-anton), Anton, Impact, sans-serif',
  "Bricolage Grotesque": 'var(--font-bricolage), "Bricolage Grotesque", system-ui, sans-serif',
  Quicksand: 'var(--font-quicksand), Quicksand, system-ui, sans-serif',
  // No longer offered, because Vietnamese accents looked clumsy in them or were missing; saved
  // invitations may still name them
  Prata: NOTO_DISPLAY_STACK,
  "Bodoni Moda": NOTO_DISPLAY_STACK,
  "Be Vietnam Pro": 'var(--font-be-vietnam), "Be Vietnam Pro", system-ui, sans-serif',
  "Plus Jakarta Sans": 'var(--font-jakarta), "Plus Jakarta Sans", system-ui, sans-serif',
};

const DARK_INK = "#1C1917";
const LIGHT_INK = "#FFFFFF";

function resolveFontStack(name: string, fallback: string): string {
  return SCRIPT_FONTS[name]?.stack ?? FONT_VAR_MAP[name] ?? `"${name}", ${fallback}`;
}

/** A font as the invitations draw it, for choosing one outside an invitation. */
export function getFontStyle(name: string): React.CSSProperties {
  return {
    fontFamily: resolveFontStack(name, "Georgia, serif"),
    fontSizeAdjust: SCRIPT_FONTS[name]?.size,
  };
}

export function isScriptFont(name: string): boolean {
  return Object.hasOwn(SCRIPT_FONTS, name);
}

/** Black or white, whichever reads better on the given `#RRGGBB` color. */
export function pickInkOn(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return LIGHT_INK;
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Contrast with white equals contrast with DARK_INK (luminance 0.0100) at about 0.2
  return luminance > 0.2 ? DARK_INK : LIGHT_INK;
}

/** How much a cover shrinks its lettering for a long name: "Minh Anh" keeps the full size, a five-word name about 60%. */
export function getNameFit(groomName: string, brideName: string): number {
  const longest = Math.max(groomName.length, brideName.length);
  return longest <= 13 ? 1 : Math.max(0.55, Math.round((13 / longest) ** 0.8 * 100) / 100);
}

export function buildThemeCssVars(data: WeddingContent): React.CSSProperties {
  return {
    "--hw-fit": getNameFit(data.heroData.groomName, data.heroData.brideName),
    "--hw-bg": data.colorPalette.bg,
    "--hw-surface": data.colorPalette.surface,
    "--hw-primary": data.colorPalette.primary,
    "--hw-on-primary": pickInkOn(data.colorPalette.primary),
    "--hw-accent": data.colorPalette.accent,
    "--hw-text": data.colorPalette.text,
    "--hw-muted": data.colorPalette.muted,
    "--hw-font-display": resolveFontStack(data.fonts.display, "Georgia, serif"),
    "--hw-display-adjust": SCRIPT_FONTS[data.fonts.display]?.size ?? "none",
    // The highlight of metal lettering: white gleams on dark paper but would vanish on light paper
    "--hw-shine":
      pickInkOn(data.colorPalette.bg) === DARK_INK
        ? "color-mix(in srgb, var(--hw-accent) 74%, white)"
        : "white",
    "--hw-font-body": resolveFontStack(data.fonts.body, "system-ui, sans-serif"),
  } as React.CSSProperties;
}
