import {
  analyzeCouple,
  rankThemesForCouple,
  type ThemeMatchCandidate,
} from "@happywed/astrology";
import { prisma } from "@happywed/database";
import { THEMES } from "@happywed/themes/registry";
import { z } from "zod";
import { apiOk, handleApiError } from "@/lib/api-response";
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
      .findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } })
      .catch(() => []);
    // Before the database is seeded the tool still answers, with the themes as they ship
    const themes =
      activeThemes.length > 0
        ? activeThemes
        : THEMES.map((theme) => ({
            ...theme,
            id: theme.code,
            previewImage: `/themes/${theme.code}.webp`,
          }));

    const recommendedThemes = rankThemesForCouple<ThemeMatchCandidate>(synergy, themes);

    return apiOk({
      synergy,
      recommendedThemes,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
