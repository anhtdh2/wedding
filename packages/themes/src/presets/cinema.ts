import type { CinemaVariant } from "../variant";
import { definePresets } from "./define";

export const CINEMA_PRESETS = definePresets<CinemaVariant>("cinema")({
  "cinema-noir-01": {
    name: "Đêm Công Chiếu",
    blurb: "Đèn tắt, phim chạy, chuyện hai bạn hiện dần trên màn ảnh rộng.",
    elements: ["WATER", "FIRE"],
    nguHanh: ["THUY", "KIM"],
    styleTags: ["FILM", "LUXURY"],
    colorTag: "DARK",
    colors: ["#0C0B0D", "#1A181C", "#C8A45C", "#D9BC7E", "#F5F1E8", "#ABA59B"],
    fonts: ["Noto Serif Display", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    ambient: "FILM_GRAIN",
    variant: { bars: "full" },
  },
  "cinema-sunset-01": {
    name: "Hoàng Hôn Cinémascope",
    blurb: "Khung hình rộng như phim đường dài, nắng cuối ngày trên vai hai người.",
    elements: ["FIRE", "EARTH"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["FILM", "DESTINATION", "VINTAGE"],
    colorTag: "BROWN",
    colors: ["#1C1210", "#2A1C18", "#E08A4F", "#EFA873", "#FBEFE4", "#C6AC9C"],
    fonts: ["Anton", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    ambient: "FILM_GRAIN",
    variant: { bars: "wide" },
  },
  "cinema-paris-01": {
    name: "Chiều Phim Pháp",
    blurb: "Nền sáng, chữ đỏ, nhịp chậm như một cuốn phim tình cảm cũ.",
    elements: ["AIR", "FIRE"],
    nguHanh: ["KIM", "HOA"],
    styleTags: ["FILM", "EDITORIAL", "ROMANTIC"],
    colorTag: "CREAM",
    colors: ["#F4EFE6", "#FFFDF8", "#A5222B", "#A5222B", "#1F1A18", "#625850"],
    fonts: ["Playfair Display", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    variant: { bars: "wide" },
  },
});
