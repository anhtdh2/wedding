import type { VinylVariant } from "../variant";
import { definePresets } from "./define";

export const VINYL_RECORD_PRESETS = definePresets<VinylVariant>("vinyl-record")({
  "vinyl-amber-01": {
    name: "Mặt A Của Tụi Mình",
    blurb: "Đĩa rút khỏi vỏ, kim hạ xuống, chuyện hai bạn phát từng bài.",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["THO", "HOA"],
    styleTags: ["VINTAGE", "YOUTHFUL"],
    colorTag: "GOLD",
    colors: ["#F6E9D2", "#FFF8EA", "#8A3B12", "#9A4312", "#2C1A10", "#6E5540"],
    fonts: ["Bricolage Grotesque", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    variant: { deck: "table" },
  },
  "vinyl-jazz-01": {
    name: "Phòng Trà Nhạc Jazz",
    blurb: "Xanh lục đậm, ánh đồng, tiếng kim rè nhẹ của phòng trà Sài Gòn cũ.",
    elements: ["EARTH", "WATER"],
    nguHanh: ["MOC", "KIM"],
    styleTags: ["VINTAGE", "LUXURY"],
    colorTag: "GREEN",
    colors: ["#0F1F1A", "#1A2E27", "#C98F4A", "#DDA968", "#F5F0E4", "#AAB8AD"],
    fonts: ["Playfair Display", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    ambient: "FILM_GRAIN",
    variant: { deck: "bare" },
  },
  "vinyl-pop-01": {
    name: "Đĩa Pop Màu Hồng",
    blurb: "Hồng kẹo, chữ đậm, bìa đĩa của đôi thuộc hết lời nhạc trẻ.",
    elements: ["FIRE", "AIR"],
    nguHanh: ["HOA", "THUY"],
    styleTags: ["YOUTHFUL", "VINTAGE"],
    colorTag: "BLUSH",
    colors: ["#FDEBEE", "#FFFFFF", "#B4235A", "#A81F53", "#31121F", "#7C5262"],
    fonts: ["Bricolage Grotesque", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    variant: { deck: "table" },
  },
});
