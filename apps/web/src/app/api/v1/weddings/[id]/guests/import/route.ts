import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { sanitizePlainText, slugifyVietnamese } from "@/lib/sanitize";

const guestImportSchema = z.object({
  guests: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        phone: z.string().max(24).optional(),
        group: z.string().max(60).optional(),
        code: z.string().max(48).optional(),
      }),
    )
    .min(1)
    .max(500),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const { id } = await context.params;
    const wedding = await prisma.wedding.findUnique({ where: { id } });
    if (!wedding) return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
      return apiError("FORBIDDEN", "Bạn không có quyền quản lý khách mời của thiệp này.", 403);
    }

    const body = await request.json();
    const { guests } = guestImportSchema.parse(body);

    const records = guests.map((g, index) => {
      const cleanName = sanitizePlainText(g.name, 120);
      const baseCode = g.code
        ? slugifyVietnamese(g.code)
        : `${slugifyVietnamese(cleanName).slice(0, 20) || "khach"}-${String(index + 1).padStart(2, "0")}-${Math.random().toString(36).slice(2, 5)}`;

      return {
        weddingId: id,
        code: baseCode,
        name: cleanName,
        phone: g.phone ? sanitizePlainText(g.phone, 24) : null,
        group: g.group ? sanitizePlainText(g.group, 60) : null,
      };
    });

    const result = await prisma.guest.createMany({
      data: records,
      skipDuplicates: true,
    });

    return apiOk({ importedCount: result.count }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
