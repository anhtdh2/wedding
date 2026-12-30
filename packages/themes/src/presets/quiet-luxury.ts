import type { ThemeVariantConfig } from "../variant";
import { definePresets } from "./define";

export const QUIET_LUXURY_PRESETS = definePresets<ThemeVariantConfig>("quiet-luxury")({
  "quiet-luxury-01": {
    name: "Dạ Tiệc Đen",
    blurb: "Mở thiệp là ảnh sáng dần lên như phim. Hợp tiệc tối ở khách sạn.",
    tier: "COUTURE",
    elements: ["EARTH", "AIR"],
    nguHanh: ["KIM", "THUY"],
    styleTags: ["LUXURY", "EDITORIAL"],
    colorTag: "DARK",
    colors: ["#121213", "#1D1D1F", "#3A3734", "#D9C08F", "#F5F2EC", "#B1ABA1"],
    fonts: ["Noto Serif Display", "Plus Jakarta Sans"],
    opening: "WAX_SEAL",
    ambient: "SPARKLES",
    variant: {},
  },
});
