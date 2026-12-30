import { analyzeCouple, rankThemesForCouple } from "@happywed/astrology";
import { prisma } from "@happywed/database";
import { THEMES } from "@happywed/themes/registry";
import { z } from "zod";
import { apiOk, handleApiError } from "@/lib/api-response";
import { toCatalogThemes } from "@/lib/catalog";
import { birthDateSchema } from "@/lib/validation";

const analyzeSchema = z.object({
  groomDob: birthDateSchema("Ngày sinh Chú rể không hợp lệ"),
  brideDob: birthDateSchema("Ngày sinh Cô dâu không hợp lệ"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { groomDob, brideDob } = analyzeSchema.parse(body);

    const synergy = analyzeCouple(groomDob, brideDob);

    const activeThemes = await prisma.theme
      .findMany({
        where: { isActive: true },
        select: {
          id: true,
          code: true,
          name: true,
          category: true,
          tier: true,
          previewImage: true,
          elements: true,
          nguHanh: true,
          styleTags: true,
        },
      })
      .catch(() => []);
    // Before the database is seeded the tool still answers, with the themes as they ship
    const themes =
      activeThemes.length > 0
        ? activeThemes
        : THEMES.map(({ code, name, category, tier, elements, nguHanh, styleTags }) => ({
            id: code,
            code,
            name,
            category,
            tier,
            previewImage: `/themes/${code}.webp`,
            elements,
            nguHanh,
            styleTags,
          }));

    const recommendedThemes = rankThemesForCouple(synergy, toCatalogThemes(themes));

    return apiOk({
      synergy,
      recommendedThemes,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
