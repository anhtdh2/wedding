import type { OrbitVariant } from "../variant";
import { definePresets } from "./define";

export const PHOTO_ORBIT_PRESETS = definePresets<OrbitVariant>("photo-orbit")({
  "orbit-violet-01": {
    name: "Quỹ Đạo Tím",
    blurb: "Ảnh cưới bay thành vòng quanh tên hai bạn, khách lấy tay xoay được.",
    elements: ["AIR", "WATER"],
    nguHanh: ["THUY", "HOA"],
    styleTags: ["LUXURY", "ROMANTIC"],
    colorTag: "DARK",
    colors: ["#130E22", "#211938", "#6D4CC2", "#C9B2F5", "#F6F2FF", "#B1A6CB"],
    fonts: ["Cormorant Garamond", "Plus Jakarta Sans"],
    opening: "SIGNATURE",
    ambient: "SPARKLES",
    variant: { tilt: -10, hasStars: true },
  },
  "orbit-pearl-01": {
    name: "Vòng Ảnh Ngọc Trai",
    blurb: "Nền ngọc trai sáng, vòng ảnh xoay chậm như hộp nhạc trên bàn.",
    elements: ["AIR", "EARTH"],
    nguHanh: ["KIM", "THO"],
    styleTags: ["KOREAN", "MINIMAL", "ROMANTIC"],
    colorTag: "CREAM",
    colors: ["#F6F3EF", "#FFFFFF", "#6E5A48", "#84633F", "#2A2420", "#6A6058"],
    fonts: ["Noto Serif Display", "Plus Jakarta Sans"],
    opening: "SIGNATURE",
    variant: { tilt: -7 },
  },
  "orbit-ocean-01": {
    name: "Vòng Quay Đại Dương",
    blurb: "Vòng ảnh xoay giữa xanh biển sâu, hợp đôi cưới gần sóng.",
    elements: ["WATER", "AIR"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["DESTINATION", "ROMANTIC"],
    colorTag: "BLUE",
    colors: ["#071D2B", "#0F2D40", "#3FA7B8", "#83D3DC", "#F0FAFB", "#9DBCC6"],
    fonts: ["Cormorant Garamond", "Plus Jakarta Sans"],
    opening: "SIGNATURE",
    variant: { tilt: -12, hasStars: true },
  },
});
