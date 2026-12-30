import type { AmbientEffect, DressCode, OpeningStyle, WeddingContent } from "@happywed/themes";

type ColorPalette = WeddingContent["colorPalette"];
type Fonts = WeddingContent["fonts"];

export interface PalettePreset {
  id: string;
  name: string;
  palette: ColorPalette;
}

// Every palette keeps text readable: see design-presets.test.ts for the contrast each one must meet
export const NGU_HANH_PALETTES: PalettePreset[] = [
  {
    id: "KIM",
    name: "Kim — Bạch Kim",
    palette: {
      bg: "#F6F6F4",
      surface: "#FFFFFF",
      primary: "#3F4347",
      accent: "#7A6843",
      text: "#1F2224",
      muted: "#5F6368",
    },
  },
  {
    id: "MOC",
    name: "Mộc — Rừng Sớm",
    palette: {
      bg: "#F2F5ED",
      surface: "#FFFFFF",
      primary: "#2F5D43",
      accent: "#66682C",
      text: "#1B2A20",
      muted: "#53635A",
    },
  },
  {
    id: "THUY",
    name: "Thủy — Đêm Biển",
    palette: {
      bg: "#0E1A2B",
      surface: "#16263C",
      primary: "#3E6C99",
      accent: "#A9C8E6",
      text: "#F1F6FB",
      muted: "#9DB3C9",
    },
  },
  {
    id: "HOA",
    name: "Hỏa — Hồng Lửa",
    palette: {
      bg: "#FBF3EF",
      surface: "#FFFBF8",
      primary: "#A32A2A",
      accent: "#A24D26",
      text: "#2E1512",
      muted: "#7A5750",
    },
  },
  {
    id: "THO",
    name: "Thổ — Đất Nung",
    palette: {
      bg: "#F6EFE3",
      surface: "#FFFCF5",
      primary: "#7A4E24",
      accent: "#84601F",
      text: "#2B2014",
      muted: "#6B5946",
    },
  },
];

export const FONT_PAIRINGS: Array<{ fonts: Fonts; note: string }> = [
  { fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" }, note: "Mềm mại, cổ điển" },
  { fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans" }, note: "Thanh, hiện đại" },
  { fonts: { display: "Playfair Display", body: "Be Vietnam Pro" }, note: "Sang trọng, rõ nét" },
  { fonts: { display: "Playfair Display", body: "Plus Jakarta Sans" }, note: "Trang nhã, gọn" },
  { fonts: { display: "Noto Serif Display", body: "Plus Jakarta Sans" }, note: "Tạp chí, nét mảnh" },
  { fonts: { display: "Noto Serif Display", body: "Be Vietnam Pro" }, note: "Thời trang, thanh thoát" },
  { fonts: { display: "Pinyon Script", body: "Be Vietnam Pro" }, note: "Chữ ký thư pháp" },
];

export const OPENING_STYLES: Array<{ value: OpeningStyle; label: string }> = [
  { value: "WAX_SEAL", label: "Dấu sáp" },
  { value: "ENVELOPE", label: "Phong bì" },
  { value: "STAR_MAP", label: "Bầu trời sao" },
  { value: "CURTAIN", label: "Rèm nhung" },
  { value: "MIRROR", label: "Gương xưa" },
  { value: "NONE", label: "Mở ngay" },
];

export const AMBIENT_EFFECTS: Array<{ value: AmbientEffect; label: string }> = [
  { value: "NONE", label: "Không có" },
  { value: "PETALS", label: "Cánh hoa rơi" },
  { value: "SPARKLES", label: "Ánh lấp lánh" },
  { value: "FILM_GRAIN", label: "Hạt phim cũ" },
];

/** Starting point when the couple turns the dress code on. */
export const DEFAULT_DRESS_CODE: DressCode = {
  title: "Trang phục gợi ý",
  note: "Bạn mặc tông màu này lên ảnh cùng tụi mình nhé.",
  colors: ["#F3E9DC", "#D8B4A0", "#8A6A5C"],
};

export function isSamePalette(a: ColorPalette, b: ColorPalette): boolean {
  return (Object.keys(a) as Array<keyof ColorPalette>).every(
    (key) => a[key].toLowerCase() === b[key].toLowerCase(),
  );
}
