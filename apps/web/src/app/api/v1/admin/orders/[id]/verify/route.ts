import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { invalidateCache } from "@/lib/redis";

const verifyOrderSchema = z.object({
  action: z.enum(["APPROVED", "REJECTED", "REVOKE"]),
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

    // Strict state machine validation
    if (action === "APPROVED" || action === "REJECTED") {
      if (order.status !== "PENDING" && order.status !== "WAITING_VERIFY") {
        return apiError(
          "CONFLICT",
          `Đơn hàng đang ở trạng thái ${order.status}, không thể chuyển sang ${action}. Dùng hành động REVOKE để thu hồi đơn đã duyệt.`,
          409,
        );
      }
    }

    if (action === "REVOKE" && order.status !== "APPROVED") {
      return apiError(
        "CONFLICT",
        "Chỉ có thể thu hồi (REVOKE) đơn hàng đang ở trạng thái APPROVED.",
        409,
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const nextStatus = action === "REVOKE" ? "REJECTED" : action;
      const updatedOrder = await tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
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
      } else if (action === "REVOKE") {
        const otherApproved = await tx.order.findFirst({
          where: {
            weddingId: order.weddingId,
            status: "APPROVED",
            id: { not: order.id },
          },
          orderBy: { approvedAt: "desc" },
        });

        await tx.wedding.update({
          where: { id: order.weddingId },
          data: otherApproved
            ? {
                status: "PUBLISHED",
                packageTier: otherApproved.packageTier,
              }
            : {
                status: "DRAFT",
                packageTier: "FREE",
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
