import { prisma } from "@happywed/database";
import { apiError } from "./api-response";
import { requireSession } from "./auth";

/** The order and the caller, or the error response to send when the caller may not see it. */
export async function authorizeOrder(id: string) {
  const session = await requireSession();
  if (!session) return { denied: apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401) };

  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true, proofImageUrl: true },
  });
  if (!order) return { denied: apiError("NOT_FOUND", "Không tìm thấy đơn hàng.", 404) };
  if (order.userId !== session.user.id && session.user.role !== "ADMIN") {
    return { denied: apiError("FORBIDDEN", "Bạn không có quyền xem đơn hàng này.", 403) };
  }
  return { order, session };
}
