import { prisma, Prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";

const duplicateSchema = z
  .object({
    ceremonyMode: z.enum(["COMBINED", "GROOM_ONLY", "BRIDE_ONLY"]).optional(),
    suffix: z.string().max(24).optional(),
  })
  .optional();

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const { id } = await context.params;
    const source = await prisma.wedding.findUnique({ where: { id } });
    if (!source) return apiError("NOT_FOUND", "Không tìm thấy thiệp nguồn.", 404);
    if (source.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền nhân bản thiệp này.", 403);
    }

    const rawBody = await request.json().catch(() => ({}));
    const options = duplicateSchema.parse(rawBody);
    const suffix = options?.suffix || Math.random().toString(36).slice(2, 6);

    const contentRecord = (source.contentJson ?? {}) as Record<string, unknown>;
    const clonedContent: Prisma.InputJsonValue = {
      ...contentRecord,
      ...(options?.ceremonyMode ? { ceremonyMode: options.ceremonyMode } : {}),
    } as Prisma.InputJsonValue;

    const duplicated = await prisma.wedding.create({
      data: {
        userId: source.userId,
        themeId: source.themeId,
        slug: `${source.slug}-${suffix}`,
        status: "DRAFT",
        packageTier: "FREE",
        groomName: source.groomName,
        groomDob: source.groomDob,
        groomZodiac: source.groomZodiac,
        groomNguHanh: source.groomNguHanh,
        brideName: source.brideName,
        brideDob: source.brideDob,
        brideZodiac: source.brideZodiac,
        brideNguHanh: source.brideNguHanh,
        ogImage: source.ogImage,
        ogTitle: source.ogTitle,
        ogDescription: source.ogDescription,
        moderateWishes: source.moderateWishes,
        contentJson: clonedContent,
      },
    });

    return apiOk(duplicated, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
