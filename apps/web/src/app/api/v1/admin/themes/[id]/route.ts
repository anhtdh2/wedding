import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { THEME_ELEMENTS, THEME_NGU_HANH, THEME_STYLE_TAGS, THEME_TIERS } from "@/lib/theme-tags";

function tagsSchema<T extends string>(tags: readonly [T, ...T[]]) {
  return z.array(z.enum(tags)).transform((values) => [...new Set(values)]);
}

const updateThemeSchema = z.object({
  isActive: z.boolean().optional(),
  tier: z.enum(THEME_TIERS).optional(),
  elements: tagsSchema(THEME_ELEMENTS).optional(),
  nguHanh: tagsSchema(THEME_NGU_HANH).optional(),
  styleTags: tagsSchema(THEME_STYLE_TAGS).optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    const { id } = await context.params;
    const data = updateThemeSchema.parse(await request.json());
    const theme = await prisma.theme.update({
      where: { id },
      data,
      select: {
        id: true,
        tier: true,
        elements: true,
        nguHanh: true,
        styleTags: true,
        isActive: true,
      },
    });
    return apiOk(theme);
  } catch (error) {
    return handleApiError(error);
  }
}
