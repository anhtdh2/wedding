import { THEME_FAMILIES, type ThemeFamily } from "@happywed/themes/families";
import type { ThemeColorTag } from "@happywed/themes/registry";
import { THEME_TAG_LABELS } from "./theme-tags";

/** The dots couples filter by. Each dot is painted like the paper or ink of the themes behind it. */
export const COLOR_FILTERS: Array<{ value: ThemeColorTag; label: string; dot: string }> = [
  { value: "CREAM", label: "Kem, trắng", dot: "#F3E8D6" },
  { value: "BLUSH", label: "Hồng phấn", dot: "#EBB9BC" },
  { value: "RED", label: "Đỏ son", dot: "#B21E2B" },
  { value: "GOLD", label: "Vàng kim", dot: "#CDA349" },
  { value: "BROWN", label: "Nâu đất", dot: "#8B5E3F" },
  { value: "GREEN", label: "Xanh lá", dot: "#5F8560" },
  { value: "BLUE", label: "Xanh biển", dot: "#3C6C9B" },
  { value: "DARK", label: "Tối sang", dot: "#1E1B21" },
];

const COLOR_LABELS = new Map(COLOR_FILTERS.map(({ value, label }) => [value, label]));

/** Words couples type for a layout that its own name does not hold. */
const FAMILY_KEYWORDS: Record<ThemeFamily, string> = {
  "arch-frame": "cửa vòm studio Hàn Quốc",
  "love-letter": "phong bì thư tay hoa",
  "imperial-lacquer": "áo dài truyền thống cung đình Huế",
  "split-editorial": "tạp chí thời trang",
  "crystal-glass": "đèn chùm tiệc tối khách sạn",
  "bento-grid": "bento lưới ảnh nhiều ảnh",
  "minimal-type": "typography tối giản không cần ảnh",
  "color-veil": "voan sương mờ",
  storybook: "hoạt hình chibi tranh vẽ",
  "antique-mirror": "cổ điển vintage",
  "vintage-film": "máy ảnh phim cũ vintage",
  "seoul-lookbook": "Hàn Quốc",
  "royal-curtain": "áo dài rèm nhung truyền thống",
  "coastal-passport": "biển du lịch hộ chiếu",
  "newsprint-gazette": "tờ báo",
  "golden-joy": "truyền thống",
  "editorial-vogue": "thời trang",
  "quiet-luxury": "sang trọng tiệc tối",
  "neo-traditional": "áo dài",
  cinema: "phim điện ảnh rạp chiếu bóng netflix",
  "lock-screen": "điện thoại iphone cuộc gọi tin nhắn chat gen z",
  "pop-up": "3d dựng giấy cắt gấp nổi popup",
  "kinetic-type": "typography poster chữ to động mạnh",
  "ink-wash": "tranh mực tàu thủy mặc thư pháp núi sông",
  "photo-orbit": "3d xoay vòng không gian carousel",
  "vinyl-record": "âm nhạc đĩa hát máy hát retro nhạc",
  "river-lantern": "hội an đèn lồng hoa đăng sông đêm",
  "zodiac-fire": "chiêm tinh cung hoàng đạo",
  "zodiac-water": "chiêm tinh cung hoàng đạo",
};

export interface SearchableTheme {
  code: string;
  name: string;
  family: ThemeFamily;
  colorTag: ThemeColorTag;
  blurb?: string;
  styleTags?: string[];
}

function toWords(text: string): string[] {
  return text.normalize("NFC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

function stripAccents(word: string): string {
  return word.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

/** For matching what people type without marks: "Kỹ Thương" -> "ky thuong". */
export function foldVietnamese(text: string): string {
  return stripAccents(text.toLowerCase());
}

function getThemeWords(theme: SearchableTheme): string[] {
  return toWords(
    [
      theme.name,
      THEME_FAMILIES[theme.family].label,
      FAMILY_KEYWORDS[theme.family],
      COLOR_LABELS.get(theme.colorTag),
      theme.blurb,
      ...(theme.styleTags ?? []).map((tag) => THEME_TAG_LABELS[tag]),
    ].join(" "),
  );
}

/**
 * Themes that hold every typed word, or the beginning of it. Words typed without accents match any
 * accents ("son" finds "sơn" and "son"); with accents they match only themselves.
 */
export function searchThemes<Theme extends SearchableTheme>(themes: Theme[], query: string): Theme[] {
  const typed = toWords(query);
  if (typed.length === 0) return themes;
  return themes.filter((theme) => {
    const words = getThemeWords(theme);
    const plainWords = words.map(stripAccents);
    return typed.every((word) =>
      (stripAccents(word) === word ? plainWords : words).some((candidate) => candidate.startsWith(word)),
    );
  });
}
