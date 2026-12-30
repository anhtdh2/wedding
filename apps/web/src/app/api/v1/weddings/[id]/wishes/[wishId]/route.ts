import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { invalidateCache } from "@/lib/redis";

const moderateWishSchema = z.object({
  isApproved: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; wishId: string }> },
) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const { id, wishId } = await context.params;
    const wedding = await prisma.wedding.findUnique({ where: { id } });
    if (!wedding) return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền duyệt lời chúc cho thiệp này.", 403);
    }

    const body = await request.json();
    const { isApproved } = moderateWishSchema.parse(body);

    const wish = await prisma.wish.update({
      where: { id: wishId, weddingId: id },
      data: { isApproved },
    });

    await invalidateCache(`wedding:public:${wedding.slug}`);
    return apiOk(wish);
  } catch (error) {
    return handleApiError(error);
  }
}
