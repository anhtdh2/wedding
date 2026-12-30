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

const FONT_VAR_MAP: Record<string, string> = {
  "Cormorant Garamond": 'var(--font-cormorant), "Cormorant Garamond", Georgia, serif',
  "Playfair Display": 'var(--font-playfair), "Playfair Display", Georgia, serif',
  "Bodoni Moda": 'var(--font-bodoni), "Bodoni Moda", Georgia, serif',
  "Be Vietnam Pro": 'var(--font-be-vietnam), "Be Vietnam Pro", system-ui, sans-serif',
  "Plus Jakarta Sans": 'var(--font-jakarta), "Plus Jakarta Sans", system-ui, sans-serif',
};

function resolveFontStack(name: string, fallback: string): string {
  return FONT_VAR_MAP[name] ?? `"${name}", ${fallback}`;
}

export function buildThemeCssVars(data: WeddingContent): React.CSSProperties {
  return {
    "--hw-bg": data.colorPalette.bg,
    "--hw-surface": data.colorPalette.surface,
    "--hw-primary": data.colorPalette.primary,
    "--hw-accent": data.colorPalette.accent,
    "--hw-text": data.colorPalette.text,
    "--hw-muted": data.colorPalette.muted,
    "--hw-font-display": resolveFontStack(data.fonts.display, "Georgia, serif"),
    "--hw-font-body": resolveFontStack(data.fonts.body, "system-ui, sans-serif"),
  } as React.CSSProperties;
}
