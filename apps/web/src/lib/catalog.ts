import { prisma } from "@happywed/database";
import { isThemeCode, THEMES, type ThemeCode } from "@happywed/themes/registry";

export interface CatalogTheme {
  code: ThemeCode;
  name: string;
  category: string;
  /** SIGNATURE or COUTURE. */
  tier: string;
  elements: string[];
  nguHanh: string[];
  styleTags: string[];
}

const BUILTIN_CATALOG: CatalogTheme[] = THEMES.flatMap((theme) =>
  isThemeCode(theme.code)
    ? [
        {
          code: theme.code,
          name: theme.name,
          category: theme.category,
          tier: theme.tier === "COUTURE" ? "COUTURE" : "SIGNATURE",
          elements: [...theme.elements],
          nguHanh: [...theme.nguHanh],
          styleTags: [...theme.styleTags],
        },
      ]
    : [],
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
    if (rows.length === 0) return BUILTIN_CATALOG;
    const order: string[] = THEMES.map((theme) => theme.code);
    return rows
      .flatMap((row) =>
        isThemeCode(row.code)
          ? [{ ...row, code: row.code, tier: row.tier === "COUTURE" ? "COUTURE" : "SIGNATURE" }]
          : [],
      )
      .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
  } catch {
    return BUILTIN_CATALOG;
  }
}
