import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, getClientIp, handleApiError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/redis";
import { sanitizePlainText, slugifyVietnamese } from "@/lib/sanitize";

const rsvpSchema = z.object({
  guestCode: z.string().max(64).optional(),
  name: z.string().min(1, "Vui lòng nhập tên").max(120),
  phone: z.string().max(24).optional(),
  rsvpStatus: z.enum(["ATTENDING", "NOT_ATTENDING", "MAYBE"]),
  attendingCount: z.number().int().min(1).max(20).default(1),
  sideAttending: z.enum(["GROOM", "BRIDE", "BOTH"]).optional(),
  note: z.string().max(300).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const ip = getClientIp(request.headers);

    // Rate limit: max 20 requests / 10 minutes per IP (handles shared office Wi-Fi & VN 4G CGNAT)
    const limit = await checkRateLimit(`ratelimit:rsvp:${slug}:${ip}`, 20, 600);
    if (!limit.allowed) {
      return apiError(
        "RATE_LIMITED",
        "Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau vài phút.",
        429,
      );
    }

    const wedding = await prisma.wedding.findUnique({
      where: { slug },
      select: { id: true, status: true, expiresAt: true },
    });
    if (!wedding || wedding.status === "ARCHIVED") {
      return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    }
    if (wedding.status !== "PUBLISHED") {
      return apiError(
        "FORBIDDEN",
        "Thiệp đang ở chế độ bản nháp, chưa mở xác nhận tham dự.",
        403,
      );
    }
    if (wedding.expiresAt && wedding.expiresAt < new Date()) {
      return apiError("EXPIRED", "Thiệp cưới này đã hết thời hạn lưu trữ.", 410);
    }

    const body = await request.json();
    const input = rsvpSchema.parse(body);

    const cleanName = sanitizePlainText(input.name, 120);
    const cleanPhone = input.phone ? sanitizePlainText(input.phone, 24) : null;
    const cleanNote = input.note ? sanitizePlainText(input.note, 300) : null;

    if (input.guestCode) {
      const existingGuest = await prisma.guest.findUnique({
        where: { weddingId_code: { weddingId: wedding.id, code: input.guestCode } },
        select: { id: true, phone: true, sideAttending: true, openedAt: true },
      });

      if (existingGuest) {
        // Security: preserve host-configured guest name & existing phone; never return PII
        const updated = await prisma.guest.update({
          where: { id: existingGuest.id },
          data: {
            phone: existingGuest.phone ?? cleanPhone,
            rsvpStatus: input.rsvpStatus,
            attendingCount: input.attendingCount,
            sideAttending: input.sideAttending ?? existingGuest.sideAttending ?? "BOTH",
            note: cleanNote,
            openedAt: existingGuest.openedAt ?? new Date(),
          },
          select: {
            rsvpStatus: true,
            attendingCount: true,
            sideAttending: true,
            updatedAt: true,
          },
        });
        return apiOk(updated);
      }
    }

    const generatedCode = `${slugifyVietnamese(cleanName).slice(0, 20) || "guest"}-${Math.random().toString(36).slice(2, 7)}`;
    const created = await prisma.guest.create({
      data: {
        weddingId: wedding.id,
        code: generatedCode,
        name: cleanName,
        phone: cleanPhone,
        rsvpStatus: input.rsvpStatus,
        attendingCount: input.attendingCount,
        sideAttending: input.sideAttending ?? "BOTH",
        note: cleanNote,
        openedAt: new Date(),
      },
      select: {
        rsvpStatus: true,
        attendingCount: true,
        sideAttending: true,
        updatedAt: true,
      },
    });

    return apiOk(created, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
