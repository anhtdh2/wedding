import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { isStoredImageUrl } from "@/lib/og";
import { DEFAULT_TRANSFER_NOTE, ORDER_CODE_PLACEHOLDER } from "@/lib/orders";

const paymentConfigSchema = z.object({
  qrImageUrl: z.string().min(1).max(500).refine(isStoredImageUrl),
  bankName: z.string().trim().min(2).max(100),
  accountNumber: z.string().trim().min(4).max(40),
  accountName: z.string().trim().min(2).max(120),
  transferNote: z
    .string()
    .trim()
    .max(80)
    .refine((value) => value.includes(ORDER_CODE_PLACEHOLDER))
    .default(DEFAULT_TRANSFER_NOTE),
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
