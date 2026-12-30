import { prisma } from "@happywed/database";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { createGuestCode } from "@/lib/guest-code";
import { guestInputSchema } from "@/lib/guest-input";
import { computeGuestStats, GUEST_SELECT, toGuestRecord } from "@/lib/guests";
import { isUniqueViolation } from "@/lib/prisma-error";
import { authorizeWedding } from "@/lib/wedding-access";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { wedding, denied } = await authorizeWedding((await context.params).id);
    if (denied) return denied;

    const rows = await prisma.guest.findMany({
      where: { weddingId: wedding.id },
      select: GUEST_SELECT,
      orderBy: { createdAt: "desc" },
    });
    const guests = rows.map(toGuestRecord);
    return apiOk({ guests, stats: computeGuestStats(guests) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { wedding, denied } = await authorizeWedding((await context.params).id);
    if (denied) return denied;

    const { code, ...input } = guestInputSchema.parse(await request.json());
    const guest = await prisma.guest.create({
      data: { ...input, code: code || createGuestCode(input.name), weddingId: wedding.id },
      select: GUEST_SELECT,
    });
    return apiOk(toGuestRecord(guest), 201);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return apiError("CONFLICT", "Mã khách này đã được dùng cho một khách khác.", 409);
    }
    return handleApiError(error);
  }
}
