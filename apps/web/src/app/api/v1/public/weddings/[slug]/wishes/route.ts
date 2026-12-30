import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, getClientIp, handleApiError } from "@/lib/api-response";
import { checkRateLimit, invalidateCache } from "@/lib/redis";
import { sanitizePlainText } from "@/lib/sanitize";

const wishSchema = z.object({
  guestName: z.string().min(1, "Vui lòng nhập tên").max(100),
  message: z.string().min(2, "Lời chúc quá ngắn").max(500),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const ip = getClientIp(request.headers);

    // Rate limit: max 20 wishes / 10 minutes per IP (handles shared office Wi-Fi & VN 4G CGNAT)
    const limit = await checkRateLimit(`ratelimit:wish:${slug}:${ip}`, 20, 600);
    if (!limit.allowed) {
      return apiError(
        "RATE_LIMITED",
        "Bạn đã gửi lời chúc quá nhanh. Vui lòng thử lại sau ít phút.",
        429,
      );
    }

    const wedding = await prisma.wedding.findUnique({
      where: { slug },
      select: { id: true, status: true, expiresAt: true, moderateWishes: true },
    });
    if (!wedding || wedding.status === "ARCHIVED") {
      return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    }
    if (wedding.status !== "PUBLISHED") {
      return apiError(
        "FORBIDDEN",
        "Thiệp đang ở chế độ bản nháp, chưa mở sổ lưu bút công khai.",
        403,
      );
    }
    if (wedding.expiresAt && wedding.expiresAt < new Date()) {
      return apiError("EXPIRED", "Thiệp cưới này đã hết thời hạn lưu trữ.", 410);
    }

    const body = await request.json();
    const input = wishSchema.parse(body);

    const wish = await prisma.wish.create({
      data: {
        weddingId: wedding.id,
        guestName: sanitizePlainText(input.guestName, 100),
        message: sanitizePlainText(input.message, 500),
        isApproved: !wedding.moderateWishes,
      },
      select: {
        id: true,
        guestName: true,
        message: true,
        isApproved: true,
        createdAt: true,
      },
    });

    if (wish.isApproved) {
      await invalidateCache(`wedding:public:${slug}`);
    }

    return apiOk(wish, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
