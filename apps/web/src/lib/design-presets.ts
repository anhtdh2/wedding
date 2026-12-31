import type { AmbientEffect, DressCode, OpeningStyle, WeddingContent } from "@happywed/themes";

type ColorPalette = WeddingContent["colorPalette"];
type Fonts = WeddingContent["fonts"];

export interface PalettePreset {
  id: string;
  name: string;
  palette: ColorPalette;
}

// Every palette keeps text readable: see design-presets.test.ts for the contrast each one must meet

/** Colors Vietnamese couples ask for most, whatever the theme. */
export const CLASSIC_PALETTES: PalettePreset[] = [
  {
    id: "PEARL",
    name: "Kem Ngọc Trai",
    palette: {
      bg: "#FAF6EE",
      surface: "#FFFEFA",
      primary: "#7C6645",
      accent: "#83693A",
      text: "#2B2620",
      muted: "#6B6255",
    },
  },
  {
    id: "ROYAL_RED",
    name: "Đỏ Son Hoàng Gia",
    palette: {
      bg: "#7E1118",
      surface: "#8F1A20",
      primary: "#E2BE73",
      accent: "#F0CF8B",
      text: "#FFF3DC",
      muted: "#F0CDB8",
    },
  },
  {
    id: "PEONY",
    name: "Hồng Mẫu Đơn",
    palette: {
      bg: "#FCF0F1",
      surface: "#FFFAFA",
      primary: "#A83A5B",
      accent: "#A4405F",
      text: "#3A1822",
      muted: "#7D525E",
    },
  },
  {
    id: "EUCALYPTUS",
    name: "Xanh Khuynh Diệp",
    palette: {
      bg: "#EEF3EE",
      surface: "#FBFDFA",
      primary: "#4C6B58",
      accent: "#55704E",
      text: "#1F2D25",
      muted: "#56675C",
    },
  },
  {
    id: "MIDNIGHT",
    name: "Xanh Biển Đêm",
    palette: {
      bg: "#0B1730",
      surface: "#13233F",
      primary: "#D9BC7C",
      accent: "#E6CC93",
      text: "#F5F1E6",
      muted: "#AEBBCF",
    },
  },
  {
    id: "CACAO",
    name: "Nâu Ca Cao Đà Lạt",
    palette: {
      bg: "#F3E9DF",
      surface: "#FDF8F2",
      primary: "#5B3A29",
      accent: "#8A5430",
      text: "#2C1B13",
      muted: "#6E5547",
    },
  },
  {
    id: "BLACK_TIE",
    name: "Đen Vàng Black-Tie",
    palette: {
      bg: "#121110",
      surface: "#1D1B19",
      primary: "#D4B26A",
      accent: "#DDBF7E",
      text: "#F6F1E7",
      muted: "#B5AB9B",
    },
  },
  {
    id: "CHAMPAGNE",
    name: "Vàng Champagne",
    palette: {
      bg: "#F7EFDD",
      surface: "#FFFBF1",
      primary: "#8E6B2C",
      accent: "#80601F",
      text: "#33270F",
      muted: "#6C5D40",
    },
  },
];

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

export const FONT_PAIRINGS: Array<{ fonts: Fonts; name: string; note: string }> = [
  {
    fonts: { display: "Great Vibes", body: "Be Vietnam Pro" },
    name: "Thư pháp hoàng gia",
    note: "Nét bay sang trọng, hợp thiệp đỏ, thiệp gấm",
  },
  {
    fonts: { display: "Alex Brush", body: "Lora" },
    name: "Thư tay êm dịu",
    note: "Chữ viết tay dễ đọc, hợp tên dài nhiều dấu",
  },
  {
    fonts: { display: "WindSong", body: "Plus Jakarta Sans" },
    name: "Gió châu Âu",
    note: "Nét mảnh, bay bổng như chữ ký cô dâu",
  },
  {
    fonts: { display: "Ms Madi", body: "Quicksand" },
    name: "Trẻ trung Gen Z",
    note: "Chữ ký nghịch ngợm đi với chữ tròn",
  },
  {
    fonts: { display: "Pinyon Script", body: "Be Vietnam Pro" },
    name: "Thiệp in truyền thống",
    note: "Chữ nghiêng cổ điển như thiệp của ba mẹ",
  },
  {
    fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans" },
    name: "Hàn Quốc tối giản",
    note: "Mảnh, thoáng, hợp ảnh studio",
  },
  {
    fonts: { display: "Cormorant Garamond", body: "Lora" },
    name: "Cổ điển văn học",
    note: "Như trang đầu một cuốn tiểu thuyết",
  },
  {
    fonts: { display: "Cormorant Garamond", body: "Be Vietnam Pro" },
    name: "Thanh lịch dễ đọc",
    note: "Mềm mà rõ, hợp mời cả ông bà",
  },
  {
    fonts: { display: "Noto Serif Display", body: "Plus Jakarta Sans" },
    name: "Tạp chí Vogue",
    note: "Nét thanh nét đậm như bìa tạp chí",
  },
  {
    fonts: { display: "Playfair Display", body: "Be Vietnam Pro" },
    name: "Sang trọng rõ nét",
    note: "Chữ to, chắc, in ra vẫn đẹp",
  },
  {
    fonts: { display: "Fraunces", body: "Lora" },
    name: "Báo hỷ hoài cổ",
    note: "Ấm và hơi xưa, hợp ảnh phim, Đà Lạt",
  },
  {
    fonts: { display: "Quicksand", body: "Quicksand" },
    name: "Tròn trịa vui tươi",
    note: "Chữ tròn gọn gàng, đọc nhanh trên điện thoại",
  },
  {
    fonts: { display: "Inter", body: "Inter" },
    name: "Gọn như ứng dụng",
    note: "Hiện đại, rõ từng dấu trên màn hình nhỏ",
  },
  {
    fonts: { display: "Anton", body: "Be Vietnam Pro" },
    name: "Áp phích phim",
    note: "Chữ cao, đậm, nhìn từ xa đã thấy tên",
  },
  {
    fonts: { display: "Bricolage Grotesque", body: "Be Vietnam Pro" },
    name: "Đậm và phóng khoáng",
    note: "Chữ mập có cá tính, hợp thiệp trẻ",
  },
];

export const OPENING_STYLES: Array<{ value: OpeningStyle; label: string }> = [
  { value: "WAX_SEAL", label: "Dấu sáp" },
  { value: "ENVELOPE", label: "Phong bì" },
  { value: "STAR_MAP", label: "Bầu trời sao" },
  { value: "CURTAIN", label: "Rèm nhung" },
  { value: "MIRROR", label: "Gương xưa" },
  { value: "SIGNATURE", label: "Riêng của mẫu" },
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

export function isSameFonts(a: Fonts, b: Fonts): boolean {
  return a.display === b.display && a.body === b.body;
}
