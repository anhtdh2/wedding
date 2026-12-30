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
    const ip = getClientIp(request);

    // Rate limit per SRS Section 4.3: max 5 requests / 10 minutes per IP
    const limit = await checkRateLimit(`ratelimit:rsvp:${slug}:${ip}`, 5, 600);
    if (!limit.allowed) {
      return apiError(
        "RATE_LIMITED",
        "Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau vài phút.",
        429,
      );
    }

    const wedding = await prisma.wedding.findUnique({
      where: { slug },
      select: { id: true, status: true },
    });
    if (!wedding || wedding.status === "ARCHIVED") {
      return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    }

    const body = await request.json();
    const input = rsvpSchema.parse(body);

    const cleanName = sanitizePlainText(input.name, 120);
    const cleanPhone = input.phone ? sanitizePlainText(input.phone, 24) : null;
    const cleanNote = input.note ? sanitizePlainText(input.note, 300) : null;

    if (input.guestCode) {
      const existingGuest = await prisma.guest.findUnique({
        where: { weddingId_code: { weddingId: wedding.id, code: input.guestCode } },
      });

      if (existingGuest) {
        const updated = await prisma.guest.update({
          where: { id: existingGuest.id },
          data: {
            name: cleanName,
            phone: cleanPhone ?? existingGuest.phone,
            rsvpStatus: input.rsvpStatus,
            attendingCount: input.attendingCount,
            sideAttending: input.sideAttending ?? existingGuest.sideAttending,
            note: cleanNote,
            openedAt: existingGuest.openedAt ?? new Date(),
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
    });

    return apiOk(created, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
