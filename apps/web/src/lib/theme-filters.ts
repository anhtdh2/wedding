import type { CatalogTheme } from "./catalog";

export interface ThemeFilters {
  style: string;
  nguHanh: string | null;
  tier: string | null;
}

export const NO_FILTERS: ThemeFilters = { style: "ALL", nguHanh: null, tier: null };

export const STYLE_FILTERS: Array<{ value: string; label: string; tags: string[] }> = [
  { value: "ALL", label: "Tất cả", tags: [] },
  { value: "ROMANTIC", label: "Lãng mạn", tags: ["ROMANTIC"] },
  { value: "KOREAN", label: "Hàn Quốc", tags: ["KOREAN"] },
  { value: "EDITORIAL", label: "Tạp chí", tags: ["EDITORIAL"] },
  { value: "TRADITIONAL", label: "Truyền thống", tags: ["TRADITIONAL", "NEO_TRADITIONAL"] },
  { value: "YOUTHFUL", label: "Trẻ trung", tags: ["YOUTHFUL"] },
  { value: "MINIMAL", label: "Tối giản", tags: ["MINIMAL"] },
  { value: "PRESS_FILM", label: "Báo cưới & Phim", tags: ["NEWSPRINT", "FILM", "VINTAGE"] },
  { value: "ILLUSTRATED", label: "Không cần ảnh", tags: ["ILLUSTRATED", "TYPOGRAPHY"] },
  { value: "LUXURY", label: "Sang trọng", tags: ["LUXURY"] },
  { value: "ASTROLOGY", label: "Chiêm tinh", tags: [] },
];

function matchesStyle(theme: CatalogTheme, style: string): boolean {
  if (style === "ALL") return true;
  if (style === "ASTROLOGY") return theme.category === "ASTROLOGY";
  const tags = STYLE_FILTERS.find((item) => item.value === style)?.tags ?? [];
  return tags.some((tag) => theme.styleTags.includes(tag));
}

export function filterThemes(themes: CatalogTheme[], filters: ThemeFilters): CatalogTheme[] {
  return themes.filter(
    (theme) =>
      matchesStyle(theme, filters.style) &&
      (!filters.nguHanh || theme.nguHanh.includes(filters.nguHanh)) &&
      (!filters.tier || theme.tier === filters.tier),
  );
}
