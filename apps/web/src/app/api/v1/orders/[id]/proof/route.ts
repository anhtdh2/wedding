import { after } from "next/server";
import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { readPrivateMedia } from "@/lib/media-storage";
import { notifyAdminOrderSubmitted } from "@/lib/notifications";
import { authorizeOrder } from "@/lib/order-access";
import { ORDER_SELECT, toOrderRecord } from "@/lib/order-records";
import { isOpenOrder, OPEN_ORDER_STATUSES } from "@/lib/orders";

const proofSchema = z.object({
  /** `originalUrl` of an uploaded QR_PROOF: a storage key, not a link. */
  proofImageUrl: z.string().min(1).max(300),
});

function closedOrder() {
  return apiError("CONFLICT", "Đơn hàng này đã được xử lý, không nhận thêm biên lai.", 409);
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { order, denied } = await authorizeOrder((await context.params).id);
    if (denied) return denied;

    const image = order.proofImageUrl ? await readPrivateMedia(order.proofImageUrl) : null;
    if (!image) return apiError("NOT_FOUND", "Đơn hàng chưa có ảnh biên lai.", 404);

    return new Response(image, {
      headers: {
        "Content-Type": "image/webp",
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { order, session, denied } = await authorizeOrder((await context.params).id);
    if (denied) return denied;
    if (!isOpenOrder(order.status)) return closedOrder();

    const { proofImageUrl } = proofSchema.parse(await request.json());
    const receipt = await prisma.mediaAsset.findFirst({
      where: { type: "QR_PROOF", userId: session.user.id, originalUrl: proofImageUrl },
      select: { id: true },
    });
    if (!receipt) {
      return apiError("VALIDATION_ERROR", "Ảnh biên lai không hợp lệ. Vui lòng tải ảnh lên lại.", 400);
    }

    // An admin may decide on the order between the check above and this write
    const { count } = await prisma.order.updateMany({
      where: { id: order.id, status: { in: [...OPEN_ORDER_STATUSES] } },
      data: { proofImageUrl, status: "WAITING_VERIFY" },
    });
    if (count === 0) return closedOrder();

    const updated = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { ...ORDER_SELECT, user: { select: { email: true } } },
    });
    const { user, ...details } = updated;
    const record = toOrderRecord(details);

    // Replacing the receipt of an order already waiting does not alert the admin again
    if (order.status === "PENDING") {
      after(() =>
        notifyAdminOrderSubmitted({
          orderCode: record.orderCode,
          packageTier: record.packageTier,
          amount: record.amount,
          coupleName: record.wedding.coupleName,
          email: user.email,
        }),
      );
    }
    return apiOk(record);
  } catch (error) {
    return handleApiError(error);
  }
}
