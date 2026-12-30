import { prisma, type Prisma } from "@happywed/database";
import { z } from "zod";
import { ApiFailure, apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { BRAND_NAME } from "@/lib/brand";
import { ORDER_SELECT, toOrderRecord } from "@/lib/order-records";
import { createOrderCode, OPEN_ORDER_STATUSES } from "@/lib/orders";
import {
  canPublishTheme,
  COUTURE_REQUIRED_MESSAGE,
  includesPackage,
  PACKAGE_NAMES,
  PAID_TIERS,
  toPackageTier,
  type PaidTier,
} from "@/lib/package-tiers";
import { loadPriceContext, quotePackage } from "@/lib/pricing";
import { isUniqueViolation } from "@/lib/prisma-error";
import { lockWedding } from "@/lib/wedding-lock";

const MAX_CODE_ATTEMPTS = 5;

const createOrderSchema = z.object({
  weddingId: z.string().min(1),
  packageTier: z.enum(PAID_TIERS),
});

/** The open order for this package, or a new one. Locking stops a double click making two. */
async function findOrCreateOrder(
  tx: Prisma.TransactionClient,
  weddingId: string,
  packageTier: PaidTier,
) {
  await lockWedding(tx, weddingId);
  const wedding = await tx.wedding.findUniqueOrThrow({
    where: { id: weddingId },
    select: { userId: true, status: true, packageTier: true, theme: { select: { tier: true } } },
  });

  if (wedding.status === "ARCHIVED") {
    throw new ApiFailure("CONFLICT", "Thiệp đang bị khóa nên chưa thể thanh toán.", 409);
  }
  if (includesPackage(wedding.packageTier, packageTier)) {
    const owned = PACKAGE_NAMES[toPackageTier(wedding.packageTier)];
    throw new ApiFailure(
      "CONFLICT",
      wedding.status === "PUBLISHED"
        ? `Thiệp đã xuất bản với gói ${owned}.`
        : `Thiệp đã có gói ${owned}. Hãy liên hệ ${BRAND_NAME} để xuất bản lại.`,
      409,
    );
  }
  if (!canPublishTheme(packageTier, wedding.theme.tier)) {
    throw new ApiFailure("VALIDATION_ERROR", COUTURE_REQUIRED_MESSAGE, 400);
  }

  const openOrder = await tx.order.findFirst({
    where: { weddingId, packageTier, status: { in: [...OPEN_ORDER_STATUSES] } },
    orderBy: { createdAt: "desc" },
    select: ORDER_SELECT,
  });
  const quote = quotePackage(
    packageTier,
    await loadPriceContext(tx, { weddingId, userId: wedding.userId }),
  );
  if (openOrder) {
    // Nothing was transferred yet: the order follows the price of today
    if (openOrder.status === "PENDING" && openOrder.amount !== quote.amount) {
      const order = await tx.order.update({
        where: { id: openOrder.id },
        data: { amount: quote.amount },
        select: ORDER_SELECT,
      });
      return { order, quote, isNew: false };
    }
    return { order: openOrder, quote, isNew: false };
  }

  const order = await tx.order.create({
    data: {
      orderCode: createOrderCode(),
      // An admin may order on behalf of the couple, who must still see the order
      userId: wedding.userId,
      weddingId,
      packageTier,
      amount: quote.amount,
    },
    select: ORDER_SELECT,
  });
  return { order, quote, isNew: true };
}

export async function GET() {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: ORDER_SELECT,
    });
    return apiOk(orders.map(toOrderRecord));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const input = createOrderSchema.parse(await request.json());

    const wedding = await prisma.wedding.findUnique({
      where: { id: input.weddingId },
      select: { userId: true },
    });
    if (!wedding) return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền tạo đơn cho thiệp này.", 403);
    }

    const paymentConfig = await prisma.paymentConfig.findUnique({ where: { id: "default" } });
    if (!paymentConfig?.isActive) {
      return apiError("PAYMENT_UNAVAILABLE", "Cổng thanh toán QR đang tạm đóng.", 503);
    }

    for (let attempt = 1; ; attempt += 1) {
      try {
        const { order, quote, isNew } = await prisma.$transaction((tx) =>
          findOrCreateOrder(tx, input.weddingId, input.packageTier),
        );
        return apiOk({ order: toOrderRecord(order), quote, paymentConfig }, isNew ? 201 : 200);
      } catch (error) {
        // The random code is already taken: draw another one
        if (!isUniqueViolation(error) || attempt === MAX_CODE_ATTEMPTS) throw error;
      }
    }
  } catch (error) {
    return handleApiError(error);
  }
}
