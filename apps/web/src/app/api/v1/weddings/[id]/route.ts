import { prisma } from "@happywed/database";
import { WeddingContentSchema } from "@happywed/themes";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { invalidateCache } from "@/lib/redis";
import { slugifyVietnamese } from "@/lib/sanitize";

const updateWeddingSchema = z.object({
  slug: z.string().min(3).max(64).optional(),
  themeId: z.string().optional(),
  ogImage: z.string().url().optional().nullable(),
  ogTitle: z.string().max(120).optional().nullable(),
  ogDescription: z.string().max(240).optional().nullable(),
  moderateWishes: z.boolean().optional(),
  contentJson: WeddingContentSchema.optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const { id } = await context.params;
    const wedding = await prisma.wedding.findUnique({
      where: { id },
      include: {
        theme: true,
        _count: { select: { guests: true, wishes: true } },
      },
    });

    if (!wedding) return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền truy cập thiệp này.", 403);
    }

    return apiOk(wedding);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const { id } = await context.params;
    const existing = await prisma.wedding.findUnique({ where: { id } });
    if (!existing) return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    if (existing.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền chỉnh sửa thiệp này.", 403);
    }

    const body = await request.json();
    const input = updateWeddingSchema.parse(body);

    const nextSlug = input.slug ? slugifyVietnamese(input.slug) : undefined;
    if (nextSlug && nextSlug !== existing.slug) {
      const collision = await prisma.wedding.findUnique({ where: { slug: nextSlug } });
      if (collision) {
        return apiError("CONFLICT", "Đường dẫn thiệp (slug) này đã có người sử dụng.", 409);
      }
    }

    const updated = await prisma.wedding.update({
      where: { id },
      data: {
        ...(nextSlug ? { slug: nextSlug } : {}),
        ...(input.themeId ? { themeId: input.themeId } : {}),
        ...(input.ogImage !== undefined ? { ogImage: input.ogImage } : {}),
        ...(input.ogTitle !== undefined ? { ogTitle: input.ogTitle } : {}),
        ...(input.ogDescription !== undefined ? { ogDescription: input.ogDescription } : {}),
        ...(input.moderateWishes !== undefined ? { moderateWishes: input.moderateWishes } : {}),
        ...(input.contentJson ? { contentJson: input.contentJson } : {}),
      },
      include: { theme: true },
    });

    await invalidateCache(`wedding:public:${existing.slug}`);
    if (nextSlug && nextSlug !== existing.slug) {
      await invalidateCache(`wedding:public:${nextSlug}`);
    }

    return apiOk(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
