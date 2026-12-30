import type { ThemeVariantConfig } from "../variant";
import { definePresets } from "./define";

export const ZODIAC_WATER_PRESETS = definePresets<ThemeVariantConfig>("zodiac-water")({
  "zodiac-water-01": {
    name: "Lunar Tide — Giao Hưởng Ánh Trăng",
    blurb: "Chạm để nối sao trên trời đêm. Hợp mệnh Thủy, mệnh Kim.",
    category: "ASTROLOGY",
    elements: ["WATER", "EARTH"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["MINIMAL", "FILM"],
    colorTag: "DARK",
    colors: ["#0F1722", "#162233", "#7DA2C4", "#DCE8F2", "#F4F8FC", "#96AEC4"],
    fonts: ["Playfair Display", "Be Vietnam Pro"],
    opening: "STAR_MAP",
    ambient: "SPARKLES",
    variant: {},
  },
});
