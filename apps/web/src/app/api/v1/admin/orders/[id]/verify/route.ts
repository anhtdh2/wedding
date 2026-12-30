import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { invalidateCache } from "@/lib/redis";

const verifyOrderSchema = z.object({
  action: z.enum(["APPROVED", "REJECTED"]),
  adminNote: z.string().max(300).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ quản trị viên mới có quyền duyệt đơn.", 403);

    const { id } = await context.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { wedding: { select: { id: true, slug: true } } },
    });
    if (!order) return apiError("NOT_FOUND", "Không tìm thấy đơn hàng.", 404);

    const body = await request.json();
    const { action, adminNote } = verifyOrderSchema.parse(body);

    const result = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id },
        data: {
          status: action,
          adminNote: adminNote ?? null,
          approvedBy: admin.user.id,
          approvedAt: action === "APPROVED" ? new Date() : null,
        },
      });

      if (action === "APPROVED") {
        await tx.wedding.update({
          where: { id: order.weddingId },
          data: {
            status: "PUBLISHED",
            packageTier: order.packageTier,
          },
        });
      }

      return updatedOrder;
    });

    await invalidateCache(`wedding:public:${order.wedding.slug}`);
    return apiOk(result);
  } catch (error) {
    return handleApiError(error);
  }
}
