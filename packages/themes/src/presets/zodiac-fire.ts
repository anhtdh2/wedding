import type { ThemeVariantConfig } from "../variant";
import { definePresets } from "./define";

export const ZODIAC_FIRE_PRESETS = definePresets<ThemeVariantConfig>("zodiac-fire")({
  "zodiac-fire-01": {
    name: "Solstice Flame — Ánh Dương Rực Rỡ",
    blurb: "Vòng mặt trời vàng trên nền nâu ấm. Hợp mệnh Hỏa, mệnh Thổ.",
    category: "ASTROLOGY",
    elements: ["FIRE", "AIR"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["EDITORIAL", "EXHIBITION"],
    colorTag: "DARK",
    colors: ["#1A120E", "#261B15", "#D97742", "#F4C27F", "#FAF3EB", "#C4A894"],
    fonts: ["Cormorant Garamond", "Be Vietnam Pro"],
    opening: "WAX_SEAL",
    ambient: "SPARKLES",
    variant: {},
  },
});
