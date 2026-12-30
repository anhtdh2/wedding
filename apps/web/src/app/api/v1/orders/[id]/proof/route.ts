import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";

const proofSchema = z.object({
  proofImageUrl: z.string().url("URL ảnh biên lai không hợp lệ").optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const { id } = await context.params;
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return apiError("NOT_FOUND", "Không tìm thấy đơn hàng.", 404);
    if (order.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền cập nhật đơn hàng này.", 403);
    }
    if (order.status === "APPROVED") {
      return apiError("CONFLICT", "Đơn hàng này đã được duyệt trước đó.", 409);
    }

    const body = await request.json();
    const { proofImageUrl } = proofSchema.parse(body);

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(proofImageUrl ? { proofImageUrl } : {}),
        status: "WAITING_VERIFY",
      },
    });

    return apiOk(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
