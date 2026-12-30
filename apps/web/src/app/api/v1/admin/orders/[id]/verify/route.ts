import { after } from "next/server";
import { prisma, type Prisma } from "@happywed/database";
import { z } from "zod";
import { ApiFailure, apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { notifyCoupleOrderStatus } from "@/lib/notifications";
import { ORDER_TRANSITIONS } from "@/lib/orders";
import { canPublishTheme, getHighestTier } from "@/lib/package-tiers";
import { invalidateCache } from "@/lib/redis";
import { sanitizePlainText } from "@/lib/sanitize";
import { computeWeddingExpiry } from "@/lib/wedding-expiry";
import { lockWedding } from "@/lib/wedding-lock";

const verifyOrderSchema = z
  .object({
    action: z.enum(["APPROVED", "REJECTED", "REVOKE"]),
    adminNote: z
      .string()
      .max(300)
      .transform((value) => sanitizePlainText(value, 300))
      .optional(),
  })
  .refine((input) => input.action === "APPROVED" || input.adminNote, {
    path: ["adminNote"],
    message: "Vui lòng nhập lý do.",
  });

/** Sets the invitation's package, whether it is live and until when, from its approved orders. */
async function syncWeddingPackage(
  tx: Prisma.TransactionClient,
  weddingId: string,
  newlyApprovedTier: string | null,
): Promise<void> {
  await lockWedding(tx, weddingId);
  const wedding = await tx.wedding.findUniqueOrThrow({
    where: { id: weddingId },
    select: { status: true, contentJson: true, theme: { select: { tier: true } } },
  });

  if (newlyApprovedTier !== null) {
    if (wedding.status === "ARCHIVED") {
      throw new ApiFailure("CONFLICT", "Thiệp đang bị khóa. Hãy mở khóa thiệp rồi duyệt đơn.", 409);
    }
    // The couple may have switched theme after ordering
    if (!canPublishTheme(newlyApprovedTier, wedding.theme.tier)) {
      throw new ApiFailure(
        "CONFLICT",
        "Thiệp đang dùng mẫu Couture nhưng đơn là gói Signature. Khách cần đổi mẫu hoặc đặt gói Couture.",
        409,
      );
    }
  }

  const approvedOrders = await tx.order.findMany({
    where: { weddingId, status: "APPROVED" },
    select: { packageTier: true, approvedAt: true },
  });
  // The highest one, so approving a late Signature order never downgrades a Couture invitation
  const packageTier = getHighestTier(approvedOrders.map((order) => order.packageTier));

  let status = wedding.status;
  if (newlyApprovedTier !== null) status = "PUBLISHED";
  else if (status === "PUBLISHED" && !canPublishTheme(packageTier, wedding.theme.tier)) {
    status = "DRAFT";
  }

  // Counted from the order that pays for the package now in force, not from one since revoked
  const paidAt = approvedOrders
    .filter((order) => order.packageTier === packageTier)
    .map((order) => order.approvedAt?.getTime() ?? 0);
  const expiresAt =
    status === "DRAFT"
      ? null
      : computeWeddingExpiry(packageTier, new Date(Math.max(0, ...paidAt)), wedding.contentJson);
  await tx.wedding.update({
    where: { id: weddingId },
    data: { status, packageTier, expiresAt },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ quản trị viên mới có quyền duyệt đơn.", 403);

    const { id } = await context.params;
    const parsed = verifyOrderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors.adminNote?.[0] ?? "Dữ liệu đầu vào không hợp lệ.",
        400,
      );
    }
    const { action, adminNote } = parsed.data;

    const order = await prisma.order.findUnique({
      where: { id },
      select: { weddingId: true, packageTier: true },
    });
    if (!order) return apiError("NOT_FOUND", "Không tìm thấy đơn hàng.", 404);

    const { from, to } = ORDER_TRANSITIONS[action];
    const updated = await prisma.$transaction(async (tx) => {
      // The status is part of the condition, so of two admins deciding at once only one succeeds
      const { count } = await tx.order.updateMany({
        where: { id, status: { in: from } },
        data: {
          status: to,
          adminNote: adminNote || null,
          approvedBy: admin.user.id,
          approvedAt: new Date(),
        },
      });
      if (count === 0) {
        throw new ApiFailure(
          "CONFLICT",
          action === "REVOKE"
            ? "Chỉ thu hồi được đơn đã duyệt."
            : "Đơn này đã được xử lý. Hãy tải lại danh sách.",
          409,
        );
      }

      if (action !== "REJECTED") {
        await syncWeddingPackage(
          tx,
          order.weddingId,
          action === "APPROVED" ? order.packageTier : null,
        );
      }
      return tx.order.findUniqueOrThrow({
        where: { id },
        include: {
          wedding: { select: { slug: true, status: true, groomName: true, brideName: true } },
          user: { select: { email: true } },
        },
      });
    });

    await invalidateCache(`wedding:public:${updated.wedding.slug}`);
    after(() =>
      notifyCoupleOrderStatus({
        action,
        email: updated.user.email,
        orderCode: updated.orderCode,
        packageTier: updated.packageTier,
        amount: updated.amount,
        coupleName: `${updated.wedding.groomName} & ${updated.wedding.brideName}`,
        slug: updated.wedding.slug,
        adminNote: updated.adminNote,
      }),
    );
    return apiOk(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
