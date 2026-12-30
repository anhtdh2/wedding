import { EditorialVogueTheme } from "./templates/editorial-vogue";
import { NeoTraditionalTheme } from "./templates/neo-traditional";
import { ZodiacFireTheme } from "./templates/zodiac-fire";
import { ZodiacWaterTheme } from "./templates/zodiac-water";
import type { ThemeRegistryEntry } from "./types";

export const DEFAULT_THEME_CODE = "editorial-vogue-01";

export const THEME_REGISTRY: Record<string, ThemeRegistryEntry> = {
  "zodiac-fire-01": {
    code: "zodiac-fire-01",
    name: "Solstice Flame — Ánh Dương Rực Rỡ",
    component: ZodiacFireTheme,
  },
  "zodiac-water-01": {
    code: "zodiac-water-01",
    name: "Lunar Tide — Giao Hưởng Ánh Trăng",
    component: ZodiacWaterTheme,
  },
  "editorial-vogue-01": {
    code: "editorial-vogue-01",
    name: "Atelier Blanc — Tạp Chí Haute Couture",
    component: EditorialVogueTheme,
  },
  "neo-traditional-01": {
    code: "neo-traditional-01",
    name: "Son Sắt — Tân Cổ Điển Đông Dương",
    component: NeoTraditionalTheme,
  },
};

export function getThemeEntry(code: string): ThemeRegistryEntry {
  return THEME_REGISTRY[code] ?? THEME_REGISTRY[DEFAULT_THEME_CODE]!;
}
