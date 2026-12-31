import type { PopUpVariant } from "../variant";
import { definePresets } from "./define";

export const POP_UP_PRESETS = definePresets<PopUpVariant>("pop-up")({
  "popup-garden-01": {
    name: "Vườn Giấy",
    blurb: "Mở thiệp ra, đồi cỏ, hoa cúc và hai bạn dựng đứng lên từ nếp gấp.",
    elements: ["EARTH", "AIR"],
    nguHanh: ["MOC", "THO"],
    styleTags: ["ILLUSTRATED", "ROMANTIC", "YOUTHFUL"],
    colorTag: "GREEN",
    colors: ["#F1F4E8", "#FFFFFF", "#3F6B4A", "#5D7038", "#22301F", "#57654F"],
    fonts: ["Fraunces", "Lora"],
    opening: "SIGNATURE",
    variant: { flower: "daisy", frame: "arch" },
  },
  "popup-blossom-01": {
    name: "Hộp Quà Mùa Xuân",
    blurb: "Từng lớp giấy hồng mở ra, mẫu đơn nở quanh khung ảnh tròn.",
    elements: ["FIRE", "WATER"],
    nguHanh: ["HOA", "THUY"],
    styleTags: ["ILLUSTRATED", "ROMANTIC"],
    colorTag: "BLUSH",
    colors: ["#FCEEEC", "#FFFFFF", "#A33F55", "#9E4257", "#3A1F26", "#7B565D"],
    fonts: ["Alex Brush", "Lora"],
    opening: "SIGNATURE",
    ambient: "PETALS",
    variant: { flower: "peony-blush", frame: "round" },
  },
  "popup-tet-01": {
    name: "Thiệp Dựng Ngày Tết",
    blurb: "Giấy đỏ, mẫu đơn vàng, dựng lên như thiệp chúc Tết cầm trên tay.",
    elements: ["FIRE", "EARTH"],
    nguHanh: ["HOA", "THO"],
    styleTags: ["ILLUSTRATED", "TRADITIONAL"],
    colorTag: "RED",
    colors: ["#FBF0DC", "#FFFAF0", "#A81E22", "#8A5A12", "#3A1512", "#7A5442"],
    fonts: ["Great Vibes", "Lora"],
    opening: "SIGNATURE",
    variant: { flower: "gold-peony", frame: "arch", tone: "formal" },
  },
});
