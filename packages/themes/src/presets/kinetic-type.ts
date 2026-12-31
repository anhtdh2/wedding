import type { KineticVariant } from "../variant";
import { definePresets } from "./define";

export const KINETIC_TYPE_PRESETS = definePresets<KineticVariant>("kinetic-type")({
  "kinetic-red-01": {
    name: "Chữ To Nói Thật",
    blurb: "Tên hai bạn to hết màn hình, chữ chạy không ngừng. Dành cho đôi thẳng tính.",
    elements: ["FIRE", "AIR"],
    nguHanh: ["HOA", "KIM"],
    styleTags: ["TYPOGRAPHY", "YOUTHFUL", "EDITORIAL"],
    colorTag: "RED",
    colors: ["#F7F3EE", "#FFFFFF", "#D3201F", "#B91B1B", "#141210", "#5F5750"],
    fonts: ["Anton", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    variant: { layout: "strip" },
  },
  "kinetic-violet-01": {
    name: "Tím Than Vỡ Tiếng",
    blurb: "Nền tím than, chữ vàng chanh, nhịp nhanh như bài nhạc mở màn.",
    elements: ["AIR", "WATER"],
    nguHanh: ["THUY", "THO"],
    styleTags: ["TYPOGRAPHY", "YOUTHFUL"],
    colorTag: "DARK",
    colors: ["#17132B", "#241E40", "#E4F25A", "#E4F25A", "#F7F6FF", "#B5AFD0"],
    fonts: ["Bricolage Grotesque", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    variant: { layout: "pill" },
  },
  "kinetic-forest-01": {
    name: "Xanh Rừng Chữ Lớn",
    blurb: "Chữ xanh rừng trên nền kem, ảnh chạy tràn hai mép. Mạnh mà vẫn ấm.",
    elements: ["EARTH", "FIRE"],
    nguHanh: ["MOC", "THO"],
    styleTags: ["TYPOGRAPHY", "EDITORIAL"],
    colorTag: "GREEN",
    colors: ["#F2EFE2", "#FFFDF5", "#1F6A45", "#1F6A45", "#13241B", "#55614F"],
    fonts: ["Bricolage Grotesque", "Be Vietnam Pro"],
    opening: "SIGNATURE",
    variant: { layout: "strip" },
  },
});
