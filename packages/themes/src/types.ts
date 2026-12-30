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
  wishes?: PublicWishItem[];
}

export interface ThemeRegistryEntry {
  code: string;
  name: string;
  component: React.ComponentType<WeddingThemeProps>;
}

export function buildThemeCssVars(data: WeddingContent): React.CSSProperties {
  return {
    "--hw-bg": data.colorPalette.bg,
    "--hw-surface": data.colorPalette.surface,
    "--hw-primary": data.colorPalette.primary,
    "--hw-accent": data.colorPalette.accent,
    "--hw-text": data.colorPalette.text,
    "--hw-muted": data.colorPalette.muted,
    "--hw-font-display": `"${data.fonts.display}", Georgia, serif`,
    "--hw-font-body": `"${data.fonts.body}", system-ui, sans-serif`,
  } as React.CSSProperties;
}
