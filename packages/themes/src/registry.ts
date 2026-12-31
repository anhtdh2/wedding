import { THEME_FAMILIES, type ThemeFamily } from "./families";
import type { ThemeRegistryEntry } from "./presets/define";
import { ANTIQUE_MIRROR_PRESETS } from "./presets/antique-mirror";
import { ARCH_FRAME_PRESETS } from "./presets/arch-frame";
import { BENTO_GRID_PRESETS } from "./presets/bento-grid";
import { COASTAL_PASSPORT_PRESETS } from "./presets/coastal-passport";
import { COLOR_VEIL_PRESETS } from "./presets/color-veil";
import { CRYSTAL_GLASS_PRESETS } from "./presets/crystal-glass";
import { EDITORIAL_VOGUE_PRESETS } from "./presets/editorial-vogue";
import { GOLDEN_JOY_PRESETS } from "./presets/golden-joy";
import { IMPERIAL_LACQUER_PRESETS } from "./presets/imperial-lacquer";
import { LOVE_LETTER_PRESETS } from "./presets/love-letter";
import { MINIMAL_TYPE_PRESETS } from "./presets/minimal-type";
import { NEO_TRADITIONAL_PRESETS } from "./presets/neo-traditional";
import { NEWSPRINT_GAZETTE_PRESETS } from "./presets/newsprint-gazette";
import { QUIET_LUXURY_PRESETS } from "./presets/quiet-luxury";
import { ROYAL_CURTAIN_PRESETS } from "./presets/royal-curtain";
import { SEOUL_LOOKBOOK_PRESETS } from "./presets/seoul-lookbook";
import { SPLIT_EDITORIAL_PRESETS } from "./presets/split-editorial";
import { STORYBOOK_PRESETS } from "./presets/storybook";
import { VINTAGE_FILM_PRESETS } from "./presets/vintage-film";
import { CINEMA_PRESETS } from "./presets/cinema";
import { LOCK_SCREEN_PRESETS } from "./presets/lock-screen";
import { POP_UP_PRESETS } from "./presets/pop-up";
import { KINETIC_TYPE_PRESETS } from "./presets/kinetic-type";
import { INK_WASH_PRESETS } from "./presets/ink-wash";
import { PHOTO_ORBIT_PRESETS } from "./presets/photo-orbit";
import { VINYL_RECORD_PRESETS } from "./presets/vinyl-record";
import { RIVER_LANTERN_PRESETS } from "./presets/river-lantern";
import { ZODIAC_FIRE_PRESETS } from "./presets/zodiac-fire";
import { ZODIAC_WATER_PRESETS } from "./presets/zodiac-water";

export { getDemoSlug, getThemeFamily, THEME_FAMILIES, type ThemeFamily } from "./families";
export type { ThemeColorTag, ThemeDefaultConfig, ThemeRegistryEntry } from "./presets/define";

/** Every theme by its code. A family's themes live in `presets/`, its component in `templates/`. */
export const THEME_REGISTRY = {
  ...ARCH_FRAME_PRESETS,
  ...LOVE_LETTER_PRESETS,
  ...IMPERIAL_LACQUER_PRESETS,
  ...SPLIT_EDITORIAL_PRESETS,
  ...CRYSTAL_GLASS_PRESETS,
  ...BENTO_GRID_PRESETS,
  ...MINIMAL_TYPE_PRESETS,
  ...COLOR_VEIL_PRESETS,
  ...STORYBOOK_PRESETS,
  ...ANTIQUE_MIRROR_PRESETS,
  ...VINTAGE_FILM_PRESETS,
  ...SEOUL_LOOKBOOK_PRESETS,
  ...ROYAL_CURTAIN_PRESETS,
  ...COASTAL_PASSPORT_PRESETS,
  ...NEWSPRINT_GAZETTE_PRESETS,
  ...GOLDEN_JOY_PRESETS,
  ...EDITORIAL_VOGUE_PRESETS,
  ...QUIET_LUXURY_PRESETS,
  ...NEO_TRADITIONAL_PRESETS,
  ...CINEMA_PRESETS,
  ...LOCK_SCREEN_PRESETS,
  ...POP_UP_PRESETS,
  ...KINETIC_TYPE_PRESETS,
  ...INK_WASH_PRESETS,
  ...PHOTO_ORBIT_PRESETS,
  ...VINYL_RECORD_PRESETS,
  ...RIVER_LANTERN_PRESETS,
  ...ZODIAC_FIRE_PRESETS,
  ...ZODIAC_WATER_PRESETS,
};

export type ThemeCode = keyof typeof THEME_REGISTRY;

export const DEFAULT_THEME_CODE: ThemeCode = "editorial-vogue-01";

/** One theme of each family, then the next of each, so that neighbors in the catalog never look alike. */
function dealByFamily(themes: ThemeRegistryEntry[]): ThemeRegistryEntry[] {
  const seen = new Map<ThemeFamily, number>();
  const rounds: ThemeRegistryEntry[][] = [];
  for (const theme of themes) {
    const round = seen.get(theme.family) ?? 0;
    seen.set(theme.family, round + 1);
    (rounds[round] ??= []).push(theme);
  }
  return rounds.flat();
}

/** The themes in catalog order, typed without their exact codes. */
export const THEMES: ThemeRegistryEntry[] = dealByFamily(Object.values(THEME_REGISTRY));

/** The themes under the name of their layout, for lists too long to read in one go. */
export const THEMES_BY_FAMILY = (Object.keys(THEME_FAMILIES) as ThemeFamily[]).map((family) => ({
  family,
  label: THEME_FAMILIES[family].label,
  themes: THEMES.filter((theme) => theme.family === family),
}));

export function isThemeCode(code: string): code is ThemeCode {
  return Object.hasOwn(THEME_REGISTRY, code);
}

/** The code itself, or the default theme when the stored one no longer exists. */
export function toThemeCode(code: string): ThemeCode {
  return isThemeCode(code) ? code : DEFAULT_THEME_CODE;
}
