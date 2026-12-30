import { THEME_FAMILIES } from "@happywed/themes/families";
import type { CatalogTheme } from "./catalog";
import { PAID_TIERS } from "./package-tiers";
import { COLOR_FILTERS, searchThemes } from "./theme-search";
import { THEME_NGU_HANH } from "./theme-tags";

export interface ThemeFilters {
  query: string;
  style: string;
  color: string | null;
  family: string | null;
  nguHanh: string | null;
  tier: string | null;
}

export const NO_FILTERS: ThemeFilters = {
  query: "",
  style: "ALL",
  color: null,
  family: null,
  nguHanh: null,
  tier: null,
};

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
  return searchThemes(themes, filters.query).filter(
    (theme) =>
      matchesStyle(theme, filters.style) &&
      (!filters.color || theme.colorTag === filters.color) &&
      (!filters.family || theme.family === filters.family) &&
      (!filters.nguHanh || theme.nguHanh.includes(filters.nguHanh)) &&
      (!filters.tier || theme.tier === filters.tier),
  );
}

/** The names the filters have in the address, and what each may hold. */
const URL_FILTERS = {
  style: STYLE_FILTERS.map((item) => item.value),
  color: COLOR_FILTERS.map((item) => item.value),
  family: Object.keys(THEME_FAMILIES),
  nguHanh: THEME_NGU_HANH,
  tier: PAID_TIERS,
} as const satisfies Record<Exclude<keyof ThemeFilters, "query">, readonly string[]>;

const URL_NAMES = { style: "style", color: "color", family: "family", nguHanh: "menh", tier: "tier" } as const;
const URL_KEYS = Object.keys(URL_NAMES) as Array<keyof typeof URL_NAMES>;
const MAX_QUERY_LENGTH = 60;

/** "?style=korean&color=red&q=son", or nothing when no filter is on. */
export function toFilterSearch(filters: ThemeFilters): string {
  const params = new URLSearchParams();
  for (const key of URL_KEYS) {
    const value = filters[key];
    if (value && value !== NO_FILTERS[key]) params.set(URL_NAMES[key], value.toLowerCase());
  }
  if (filters.query.trim()) params.set("q", filters.query.trim());
  const search = params.toString();
  return search && `?${search}`;
}

/** Filters from an address somebody shared. Unknown values are left out. */
export function parseFilterSearch(params: Record<string, string | string[] | undefined>): ThemeFilters {
  const read = (name: string) => [params[name]].flat()[0] ?? "";
  const filters = { ...NO_FILTERS, query: read("q").slice(0, MAX_QUERY_LENGTH) };
  for (const key of URL_KEYS) {
    const typed = read(URL_NAMES[key]).toLowerCase();
    const value = (URL_FILTERS[key] as readonly string[]).find((item) => item.toLowerCase() === typed);
    if (value) filters[key] = value;
  }
  return filters;
}
