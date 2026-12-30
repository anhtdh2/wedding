import { prisma } from "@happywed/database";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const config = await prisma.paymentConfig.findUnique({
      where: { id: "default" },
    });

    if (!config || !config.isActive) {
      return apiError("NOT_FOUND", "Cổng thanh toán QR hiện chưa được cấu hình.", 404);
    }

    return apiOk(config);
  } catch (error) {
    return handleApiError(error);
  }
}
