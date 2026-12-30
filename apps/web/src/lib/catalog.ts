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

/** Themes couples can choose right now, in catalog order. Admin can switch any of them off. */
export async function loadCatalogThemes(): Promise<CatalogTheme[]> {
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
  const order: string[] = THEMES.map((theme) => theme.code);
  return rows
    .flatMap((row) =>
      isThemeCode(row.code)
        ? [{ ...row, code: row.code, tier: row.tier === "COUTURE" ? "COUTURE" : "SIGNATURE" }]
        : [],
    )
    .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
}
