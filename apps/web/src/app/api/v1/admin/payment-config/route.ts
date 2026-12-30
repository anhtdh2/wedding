import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

const paymentConfigSchema = z.object({
  qrImageUrl: z.string().min(1),
  bankName: z.string().min(2).max(100),
  accountNumber: z.string().min(4).max(40),
  accountName: z.string().min(2).max(120),
  transferNote: z.string().min(2).max(80).default("HW {ORDER_CODE}"),
  isActive: z.boolean().default(true),
});

export async function PUT(request: Request) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ quản trị viên mới có quyền cấu hình QR.", 403);

    const body = await request.json();
    const input = paymentConfigSchema.parse(body);

    const config = await prisma.paymentConfig.upsert({
      where: { id: "default" },
      update: input,
      create: {
        id: "default",
        ...input,
      },
    });

    return apiOk(config);
  } catch (error) {
    return handleApiError(error);
  }
}
