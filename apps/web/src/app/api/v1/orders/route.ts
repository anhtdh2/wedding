import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";

const PACKAGE_PRICING_VND: Record<"SIGNATURE" | "COUTURE", number> = {
  SIGNATURE: 499000,
  COUTURE: 1990000,
};

const createOrderSchema = z.object({
  weddingId: z.string().min(1),
  packageTier: z.enum(["SIGNATURE", "COUTURE"]),
});

function generateOrderCode(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `HW${randomDigits}`;
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const body = await request.json();
    const input = createOrderSchema.parse(body);

    const wedding = await prisma.wedding.findUnique({ where: { id: input.weddingId } });
    if (!wedding) return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền tạo đơn cho thiệp này.", 403);
    }

    const order = await prisma.order.create({
      data: {
        orderCode: generateOrderCode(),
        userId: session.user.id,
        weddingId: wedding.id,
        packageTier: input.packageTier,
        amount: PACKAGE_PRICING_VND[input.packageTier],
        status: "PENDING",
      },
    });

    const paymentConfig = await prisma.paymentConfig.findUnique({ where: { id: "default" } });

    return apiOk({ order, paymentConfig }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
