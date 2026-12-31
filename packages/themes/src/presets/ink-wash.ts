import type { InkVariant } from "../variant";
import { definePresets } from "./define";

export const INK_WASH_PRESETS = definePresets<InkVariant>("ink-wash")({
  "ink-moon-01": {
    name: "Trăng Trên Núi",
    blurb: "Một giọt mực loang ra thành núi, thành thuyền, thành hai người dưới trăng.",
    elements: ["WATER", "EARTH"],
    nguHanh: ["THUY", "KIM"],
    styleTags: ["NEO_TRADITIONAL", "MINIMAL"],
    colorTag: "CREAM",
    colors: ["#F5F1E8", "#FCFAF4", "#26282B", "#A3271F", "#1E1F21", "#5E5C57"],
    fonts: ["Cormorant Garamond", "Lora"],
    opening: "SIGNATURE",
    variant: { composition: "moon" },
  },
  "ink-indigo-01": {
    name: "Mực Chàm Sông Hương",
    blurb: "Mực chàm loang trên giấy dó, thuyền nhỏ trôi ngang tên hai bạn.",
    elements: ["WATER", "AIR"],
    nguHanh: ["THUY", "MOC"],
    styleTags: ["NEO_TRADITIONAL", "ROMANTIC"],
    colorTag: "BLUE",
    colors: ["#EFF2F1", "#FBFCFB", "#1F3A5C", "#8C4A1E", "#182434", "#55616C"],
    fonts: ["Noto Serif Display", "Lora"],
    opening: "SIGNATURE",
    variant: { composition: "scroll" },
  },
  "ink-night-01": {
    name: "Mực Đêm Ánh Bạc",
    blurb: "Giấy đen, mực trắng, dấu son đỏ. Tranh thủy mặc nhìn dưới đêm.",
    elements: ["WATER", "FIRE"],
    nguHanh: ["THUY", "HOA"],
    styleTags: ["NEO_TRADITIONAL", "LUXURY"],
    colorTag: "DARK",
    colors: ["#121417", "#1D2125", "#C9CED3", "#F0826B", "#F2F1EC", "#A5A9AD"],
    fonts: ["Cormorant Garamond", "Lora"],
    opening: "SIGNATURE",
    variant: { composition: "moon" },
  },
});
