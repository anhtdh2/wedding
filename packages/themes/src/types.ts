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

const FONT_VAR_MAP: Record<string, string> = {
  "Cormorant Garamond": 'var(--font-cormorant), "Cormorant Garamond", Georgia, serif',
  "Playfair Display": 'var(--font-playfair), "Playfair Display", Georgia, serif',
  "Noto Serif Display": NOTO_DISPLAY_STACK,
  "Pinyon Script": PINYON_STACK,
  // No longer offered, because Vietnamese accents looked clumsy in them or were missing; saved
  // invitations may still name them
  Prata: NOTO_DISPLAY_STACK,
  "Bodoni Moda": NOTO_DISPLAY_STACK,
  "Dancing Script": PINYON_STACK,
  "Be Vietnam Pro": 'var(--font-be-vietnam), "Be Vietnam Pro", system-ui, sans-serif',
  "Plus Jakarta Sans": 'var(--font-jakarta), "Plus Jakarta Sans", system-ui, sans-serif',
};

/** Scripts are drawn small beside other faces; this brings their lowercase letters up to size. */
const SCRIPT_X_HEIGHT = "0.36";

const DARK_INK = "#1C1917";
const LIGHT_INK = "#FFFFFF";

function resolveFontStack(name: string, fallback: string): string {
  return FONT_VAR_MAP[name] ?? `"${name}", ${fallback}`;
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

export function buildThemeCssVars(data: WeddingContent): React.CSSProperties {
  return {
    "--hw-bg": data.colorPalette.bg,
    "--hw-surface": data.colorPalette.surface,
    "--hw-primary": data.colorPalette.primary,
    "--hw-on-primary": pickInkOn(data.colorPalette.primary),
    "--hw-accent": data.colorPalette.accent,
    "--hw-text": data.colorPalette.text,
    "--hw-muted": data.colorPalette.muted,
    "--hw-font-display": resolveFontStack(data.fonts.display, "Georgia, serif"),
    "--hw-display-adjust": resolveFontStack(data.fonts.display, "") === PINYON_STACK ? SCRIPT_X_HEIGHT : "none",
    "--hw-font-body": resolveFontStack(data.fonts.body, "system-ui, sans-serif"),
  } as React.CSSProperties;
}
