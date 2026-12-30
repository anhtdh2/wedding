import { prisma } from "@happywed/database";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { guestUpdateSchema } from "@/lib/guest-input";
import { GUEST_SELECT, toGuestRecord } from "@/lib/guests";
import { isUniqueViolation } from "@/lib/prisma-error";
import { authorizeWedding } from "@/lib/wedding-access";

type RouteContext = { params: Promise<{ id: string; guestId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id, guestId } = await context.params;
    const { wedding, denied } = await authorizeWedding(id);
    if (denied) return denied;

    const data = guestUpdateSchema.parse(await request.json());
    const guest = await prisma.guest.update({
      where: { id: guestId, weddingId: wedding.id },
      data,
      select: GUEST_SELECT,
    });
    return apiOk(toGuestRecord(guest));
  } catch (error) {
    if (isUniqueViolation(error)) {
      return apiError("CONFLICT", "Mã khách này đã được dùng cho một khách khác.", 409);
    }
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id, guestId } = await context.params;
    const { wedding, denied } = await authorizeWedding(id);
    if (denied) return denied;

    await prisma.guest.delete({ where: { id: guestId, weddingId: wedding.id } });
    return apiOk({ id: guestId });
  } catch (error) {
    return handleApiError(error);
  }
}
