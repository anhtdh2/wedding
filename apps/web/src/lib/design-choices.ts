import type { OpeningStyle, WeddingContent } from "@happywed/themes";
import { OPENING_STYLES } from "./design-presets";

/** What a couple changed on a theme. Anything missing stays as the theme draws it. */
export interface DesignChoices {
  colorPalette?: WeddingContent["colorPalette"];
  fonts?: WeddingContent["fonts"];
  openingStyle?: OpeningStyle;
}

export interface DesignDraft extends DesignChoices {
  themeCode: string;
}

const PALETTE_KEYS = ["bg", "surface", "primary", "accent", "text", "muted"] as const;

function pickText<Key extends string>(
  value: unknown,
  keys: readonly Key[],
  isValid: (text: string) => boolean,
): Record<Key, string> | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const entries = keys.map((key) => [key, (value as Record<string, unknown>)[key]] as const);
  if (!entries.every(([, text]) => typeof text === "string" && isValid(text))) return undefined;
  return Object.fromEntries(entries) as Record<Key, string>;
}

export function parseDesignDraft(value: unknown): DesignDraft | null {
  if (typeof value !== "object" || value === null) return null;
  const { themeCode, colorPalette, fonts, openingStyle } = value as Record<string, unknown>;
  if (typeof themeCode !== "string" || !themeCode) return null;
  const palette = pickText(colorPalette, PALETTE_KEYS, (text) => /^#[0-9a-f]{6}$/i.test(text));
  const pair = pickText(fonts, ["display", "body"] as const, (text) => text.length > 0 && text.length <= 60);
  const opening = OPENING_STYLES.find((style) => style.value === openingStyle)?.value;
  return {
    themeCode,
    ...(palette && { colorPalette: palette }),
    ...(pair && { fonts: pair }),
    ...(opening && { openingStyle: opening }),
  };
}

export function hasChoices({ colorPalette, fonts, openingStyle }: DesignChoices): boolean {
  return Boolean(colorPalette || fonts || openingStyle);
}

/** What was mixed for this theme. A mix made on another theme does not count. */
export function getChoicesFor(draft: DesignDraft | null, themeCode: string | undefined): DesignChoices | null {
  if (!draft || draft.themeCode !== themeCode || !hasChoices(draft)) return null;
  const { colorPalette, fonts, openingStyle } = draft;
  return {
    ...(colorPalette && { colorPalette }),
    ...(fonts && { fonts }),
    ...(openingStyle && { openingStyle }),
  };
}
