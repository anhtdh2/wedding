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

export interface ThemeRegistryEntry {
  code: string;
  name: string;
  component: React.ComponentType<WeddingThemeProps>;
}

const PRATA_STACK = 'var(--font-prata), "Prata", Georgia, serif';

const FONT_VAR_MAP: Record<string, string> = {
  "Cormorant Garamond": 'var(--font-cormorant), "Cormorant Garamond", Georgia, serif',
  "Playfair Display": 'var(--font-playfair), "Playfair Display", Georgia, serif',
  Prata: PRATA_STACK,
  // Replaced by Prata because it has no Vietnamese letters; saved invitations may still name it
  "Bodoni Moda": PRATA_STACK,
  "Be Vietnam Pro": 'var(--font-be-vietnam), "Be Vietnam Pro", system-ui, sans-serif',
  "Plus Jakarta Sans": 'var(--font-jakarta), "Plus Jakarta Sans", system-ui, sans-serif',
};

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
    "--hw-font-body": resolveFontStack(data.fonts.body, "system-ui, sans-serif"),
  } as React.CSSProperties;
}
