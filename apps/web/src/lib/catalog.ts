import { prisma } from "@happywed/database";
import {
  isThemeCode,
  THEME_REGISTRY,
  THEMES,
  type ThemeCode,
  type ThemeColorTag,
  type ThemeFamily,
} from "@happywed/themes/registry";

export interface CatalogTheme {
  code: ThemeCode;
  name: string;
  /** One line telling couples whether the theme is for them. */
  blurb: string;
  category: string;
  /** SIGNATURE or COUTURE. */
  tier: string;
  family: ThemeFamily;
  colorTag: ThemeColorTag;
  elements: string[];
  nguHanh: string[];
  styleTags: string[];
}

type ThemeRow = Pick<CatalogTheme, "name" | "category" | "tier" | "elements" | "nguHanh" | "styleTags"> & {
  code: string;
};

const CATALOG_ORDER = new Map(THEMES.map((theme, index) => [theme.code, index]));

/** What is stored, plus what only the registry knows. Drops themes the code no longer draws. */
export function toCatalogThemes<Row extends ThemeRow>(rows: Row[]): Array<Row & CatalogTheme> {
  return rows
    .flatMap((row) => {
      if (!isThemeCode(row.code)) return [];
      const { blurb, family, colorTag } = THEME_REGISTRY[row.code];
      const tier = row.tier === "COUTURE" ? "COUTURE" : "SIGNATURE";
      return [{ ...row, code: row.code, tier, blurb, family, colorTag }];
    })
    .sort((a, b) => CATALOG_ORDER.get(a.code)! - CATALOG_ORDER.get(b.code)!);
}

const BUILTIN_CATALOG: CatalogTheme[] = toCatalogThemes(
  THEMES.map(({ code, name, category, tier, elements, nguHanh, styleTags }) => ({
    code,
    name,
    category,
    tier,
    elements,
    nguHanh,
    styleTags,
  })),
);

/** Themes couples can choose right now, in catalog order. Admin can switch any of them off. */
export async function loadCatalogThemes(): Promise<CatalogTheme[]> {
  try {
    const rows = await prisma.theme.findMany({
      where: { isActive: true },
      select: {
        code: true,
        name: true,
        category: true,
        tier: true,
        elements: true,
        nguHanh: true,
        styleTags: true,
      },
    });
    return rows.length === 0 ? BUILTIN_CATALOG : toCatalogThemes(rows);
  } catch {
    return BUILTIN_CATALOG;
  }
}
