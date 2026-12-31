import type { LanternVariant } from "../variant";
import { definePresets } from "./define";

export const RIVER_LANTERN_PRESETS = definePresets<LanternVariant>("river-lantern")({
  "lantern-hoian-01": {
    name: "Đêm Hoa Đăng Hội An",
    blurb: "Chạm để thắp đèn, cả dòng sông sáng lên quanh tên hai bạn.",
    elements: ["FIRE", "WATER"],
    nguHanh: ["HOA", "THUY"],
    styleTags: ["NEO_TRADITIONAL", "ROMANTIC", "DESTINATION"],
    colorTag: "RED",
    colors: ["#1C0D12", "#2C161C", "#C4372B", "#F2B45E", "#FCF1E2", "#C9A99A"],
    fonts: ["Cormorant Garamond", "Lora"],
    opening: "SIGNATURE",
    variant: { frame: "moon" },
  },
  "lantern-river-01": {
    name: "Sông Đêm Thả Đèn",
    blurb: "Đèn giấy trôi trên nước xanh đêm, trăng tròn ôm ảnh hai người.",
    elements: ["WATER", "EARTH"],
    nguHanh: ["THUY", "KIM"],
    styleTags: ["ROMANTIC", "DESTINATION"],
    colorTag: "BLUE",
    colors: ["#0B1830", "#142645", "#C9762F", "#F0BC74", "#F6F1E6", "#A3B2CB"],
    fonts: ["Alex Brush", "Lora"],
    opening: "SIGNATURE",
    variant: { frame: "moon" },
  },
  "lantern-jade-01": {
    name: "Lồng Đèn Lụa Xanh",
    blurb: "Đèn lụa xanh ngọc treo trước hiên, nhẹ và sáng như rằm tháng Tám.",
    elements: ["EARTH", "WATER"],
    nguHanh: ["MOC", "THUY"],
    styleTags: ["NEO_TRADITIONAL", "TRADITIONAL"],
    colorTag: "GREEN",
    colors: ["#0D211F", "#17322F", "#1F7463", "#E3C079", "#F4F3E8", "#A3BAB1"],
    fonts: ["Great Vibes", "Lora"],
    opening: "SIGNATURE",
    variant: { frame: "lantern", tone: "formal" },
  },
});
