import { analyzePerson } from "@happywed/astrology";
import { prisma } from "@happywed/database";
import {
  createDefaultWeddingContent,
  OpeningStyleSchema,
  SectionIdSchema,
  type SectionId,
} from "@happywed/themes";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { slugifyVietnamese } from "@/lib/sanitize";

const createWeddingSchema = z.object({
  themeId: z.string().min(1),
  groomName: z.string().min(1).max(100),
  brideName: z.string().min(1).max(100),
  groomDob: z.string().optional(),
  brideDob: z.string().optional(),
  slug: z.string().min(3).max(64).optional(),
});

export async function GET() {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const weddings = await prisma.wedding.findMany({
      where: { userId: session.user.id },
      include: {
        theme: { select: { id: true, code: true, name: true, tier: true } },
        _count: { select: { guests: true, wishes: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return apiOk(weddings);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const body = await request.json();
    const input = createWeddingSchema.parse(body);

    const theme = await prisma.theme.findUnique({ where: { id: input.themeId } });
    if (!theme || !theme.isActive) {
      return apiError("NOT_FOUND", "Không tìm thấy mẫu thiệp.", 404);
    }

    const groomAstro = input.groomDob ? analyzePerson(input.groomDob) : null;
    const brideAstro = input.brideDob ? analyzePerson(input.brideDob) : null;

    const baseSlug =
      input.slug
        ? slugifyVietnamese(input.slug)
        : slugifyVietnamese(`${input.groomName}-${input.brideName}`);
    const uniqueSlug = `${baseSlug || "wedding"}-${Math.random().toString(36).slice(2, 6)}`;

    const themeDefaults = (theme.defaultConfig ?? {}) as Record<string, unknown>;
    const parsedOpening = OpeningStyleSchema.safeParse(themeDefaults.openingStyle);
    const parsedOrder = z.array(SectionIdSchema).safeParse(themeDefaults.sectionOrder);
    const parsedEnabled = z
      .record(SectionIdSchema, z.boolean())
      .safeParse(themeDefaults.enabledSections);

    const contentJson = createDefaultWeddingContent({
      groomName: input.groomName,
      brideName: input.brideName,
      astrologyBadge:
        groomAstro && brideAstro
          ? `${groomAstro.zodiac.nameVi} (${groomAstro.eastern.nguHanhVi}) × ${brideAstro.zodiac.nameVi} (${brideAstro.eastern.nguHanhVi})`
          : undefined,
      colorPalette: themeDefaults.colorPalette as Record<string, string> | undefined,
      fonts: themeDefaults.fonts as Record<string, string> | undefined,
      openingStyle: parsedOpening.success ? parsedOpening.data : undefined,
      sectionOrder: parsedOrder.success ? (parsedOrder.data as SectionId[]) : undefined,
      enabledSections: parsedEnabled.success ? parsedEnabled.data : undefined,
    });

    const wedding = await prisma.wedding.create({
      data: {
        userId: session.user.id,
        themeId: theme.id,
        slug: uniqueSlug,
        groomName: input.groomName,
        groomDob: input.groomDob ? new Date(input.groomDob) : null,
        groomZodiac: groomAstro?.zodiac.sign,
        groomNguHanh: groomAstro?.eastern.nguHanh,
        brideName: input.brideName,
        brideDob: input.brideDob ? new Date(input.brideDob) : null,
        brideZodiac: brideAstro?.zodiac.sign,
        brideNguHanh: brideAstro?.eastern.nguHanh,
        ogTitle: `Thiệp cưới ${input.groomName} & ${input.brideName}`,
        ogDescription: "Trân trọng kính mời bạn tới chung vui ngày trọng đại của chúng tôi.",
        contentJson,
      },
      include: { theme: true },
    });

    return apiOk(wedding, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
