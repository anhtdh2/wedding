import type { ThemeVariantConfig } from "../variant";
import { STORY_FIRST, definePresets } from "./define";

export const EDITORIAL_VOGUE_PRESETS = definePresets<ThemeVariantConfig>("editorial-vogue")({
  "editorial-vogue-01": {
    name: "Atelier Blanc — Tạp Chí Haute Couture",
    blurb: "Tên hai bạn lên bìa tạp chí, chuyện tình thành bài phỏng vấn.",
    tier: "COUTURE",
    elements: ["AIR", "EARTH"],
    nguHanh: ["KIM", "THO"],
    styleTags: ["EDITORIAL", "MINIMAL", "FILM"],
    colorTag: "CREAM",
    colors: ["#FAF8F5", "#FFFFFF", "#1C1917", "#826D52", "#1C1917", "#746E69"],
    fonts: ["Noto Serif Display", "Plus Jakarta Sans"],
    opening: "ENVELOPE",
    order: STORY_FIRST,
    variant: {},
  },
});
