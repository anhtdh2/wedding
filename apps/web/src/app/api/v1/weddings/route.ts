import { analyzePerson } from "@happywed/astrology";
import { prisma } from "@happywed/database";
import { createDefaultWeddingContent } from "@happywed/themes";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { getChoicesFor, parseDesignDraft } from "@/lib/design-choices";
import { defaultOgTitle, DEFAULT_OG_DESCRIPTION } from "@/lib/og";
import { isUniqueViolation } from "@/lib/prisma-error";
import { sanitizePlainText, slugifyVietnamese } from "@/lib/sanitize";
import { isUsableSlug, suggestWeddingSlug } from "@/lib/slug";
import { parseThemeDefaults } from "@/lib/theme-defaults";
import { getThemeSongUrl } from "@/lib/theme-songs";
import { birthDateSchema } from "@/lib/validation";

function personNameSchema(message: string) {
  return z
    .string()
    .max(100)
    .transform((value) => sanitizePlainText(value, 100))
    .pipe(z.string().min(1, message));
}

const createWeddingSchema = z.object({
  themeId: z.string().min(1),
  groomName: personNameSchema("Vui lòng nhập tên Chú rể"),
  brideName: personNameSchema("Vui lòng nhập tên Cô dâu"),
  groomDob: birthDateSchema("Ngày sinh Chú rể không hợp lệ").optional(),
  brideDob: birthDateSchema("Ngày sinh Cô dâu không hợp lệ").optional(),
  slug: z.string().min(3).max(64).optional(),
  /** Colors, fonts and opening chosen in the quick preview. */
  design: z.record(z.unknown()).optional(),
});

function slugConflict() {
  return apiError("CONFLICT", "Đường dẫn thiệp (slug) này đã có người sử dụng.", 409);
}

async function isSlugTaken(slug: string): Promise<boolean> {
  return (await prisma.wedding.count({ where: { slug } })) > 0;
}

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

    let slug: string;
    if (input.slug) {
      // A link the couple typed themselves is used as is, never silently altered
      slug = slugifyVietnamese(input.slug);
      if (!isUsableSlug(slug)) {
        return apiError("VALIDATION_ERROR", "Đường dẫn thiệp (slug) này không dùng được.", 400);
      }
      if (await isSlugTaken(slug)) return slugConflict();
    } else {
      slug = suggestWeddingSlug(input.groomName, input.brideName);
      if (!isUsableSlug(slug) || (await isSlugTaken(slug))) {
        slug = `${slug || "wedding"}-${Math.random().toString(36).slice(2, 6)}`;
      }
    }

    const themeDefaults = parseThemeDefaults(theme.defaultConfig);
    const defaults = createDefaultWeddingContent({
      groomName: input.groomName,
      brideName: input.brideName,
      astrologyBadge:
        groomAstro && brideAstro
          ? `${groomAstro.zodiac.nameVi} (${groomAstro.eastern.nguHanhVi}) × ${brideAstro.zodiac.nameVi} (${brideAstro.eastern.nguHanhVi})`
          : undefined,
      ...themeDefaults,
      ...getChoicesFor(parseDesignDraft({ ...input.design, themeCode: theme.code }), theme.code),
    });
    const contentJson = { ...defaults, musicUrl: getThemeSongUrl(theme.code) };

    const wedding = await prisma.wedding.create({
      data: {
        userId: session.user.id,
        themeId: theme.id,
        slug,
        groomName: input.groomName,
        groomDob: input.groomDob ? new Date(input.groomDob) : null,
        groomZodiac: groomAstro?.zodiac.sign,
        groomNguHanh: groomAstro?.eastern.nguHanh,
        brideName: input.brideName,
        brideDob: input.brideDob ? new Date(input.brideDob) : null,
        brideZodiac: brideAstro?.zodiac.sign,
        brideNguHanh: brideAstro?.eastern.nguHanh,
        ogTitle: defaultOgTitle(input.groomName, input.brideName),
        ogDescription: DEFAULT_OG_DESCRIPTION,
        contentJson,
      },
      include: { theme: true },
    });

    return apiOk(wedding, 201);
  } catch (error) {
    // Two requests can pass the availability check at once; the unique index has the last word
    if (isUniqueViolation(error)) {
      return slugConflict();
    }
    return handleApiError(error);
  }
}
