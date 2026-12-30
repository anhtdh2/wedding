import { analyzeCouple, rankThemesForCouple } from "@happywed/astrology";
import { prisma } from "@happywed/database";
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

    let themes = await prisma.theme
      .findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      })
      .catch(() => []);

    if (themes.length === 0) {
      // Graceful fallback before DB is seeded so the astrology tool works immediately
      themes = [
        {
          id: "seed-fire",
          code: "zodiac-fire-01",
          name: "Solstice Flame — Ánh Dương Rực Rỡ",
          category: "ASTROLOGY",
          tier: "SIGNATURE",
          previewImage: "/themes/zodiac-fire-01.webp",
          demoUrl: "/demo-zodiac-fire",
          elements: ["FIRE", "AIR"],
          nguHanh: ["HOA", "THO"],
          styleTags: ["EDITORIAL", "EXHIBITION"],
          defaultConfig: {},
          isActive: true,
          createdAt: new Date(),
        },
        {
          id: "seed-water",
          code: "zodiac-water-01",
          name: "Lunar Tide — Giao Hưởng Ánh Trăng",
          category: "ASTROLOGY",
          tier: "SIGNATURE",
          previewImage: "/themes/zodiac-water-01.webp",
          demoUrl: "/demo-zodiac-water",
          elements: ["WATER", "EARTH"],
          nguHanh: ["THUY", "MOC"],
          styleTags: ["MINIMAL", "FILM"],
          defaultConfig: {},
          isActive: true,
          createdAt: new Date(),
        },
        {
          id: "seed-vogue",
          code: "editorial-vogue-01",
          name: "Atelier Blanc — Tạp Chí Haute Couture",
          category: "HIGH_ART",
          tier: "COUTURE",
          previewImage: "/themes/editorial-vogue-01.webp",
          demoUrl: "/demo-editorial-vogue",
          elements: ["AIR", "EARTH"],
          nguHanh: ["KIM", "THO"],
          styleTags: ["EDITORIAL", "MINIMAL", "FILM"],
          defaultConfig: {},
          isActive: true,
          createdAt: new Date(),
        },
        {
          id: "seed-neo",
          code: "neo-traditional-01",
          name: "Son Sắt — Tân Cổ Điển Đông Dương",
          category: "NGU_HANH",
          tier: "SIGNATURE",
          previewImage: "/themes/neo-traditional-01.webp",
          demoUrl: "/demo-neo-traditional",
          elements: ["EARTH", "FIRE"],
          nguHanh: ["HOA", "MOC", "THO", "KIM"],
          styleTags: ["NEO_TRADITIONAL", "EXHIBITION"],
          defaultConfig: {},
          isActive: true,
          createdAt: new Date(),
        },
      ];
    }

    const recommendedThemes = rankThemesForCouple(synergy, themes);

    return apiOk({
      synergy,
      recommendedThemes,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
