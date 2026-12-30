import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiOk, handleApiError } from "@/lib/api-response";
import { invalidateCache } from "@/lib/redis";
import { authorizeWedding } from "@/lib/wedding-access";
import { toWishRecord, WISH_SELECT } from "@/lib/wishes";

type RouteContext = { params: Promise<{ id: string; wishId: string }> };

const moderateWishSchema = z.object({
  isApproved: z.boolean(),
});

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id, wishId } = await context.params;
    const { wedding, denied } = await authorizeWedding(id);
    if (denied) return denied;

    const { isApproved } = moderateWishSchema.parse(await request.json());
    const wish = await prisma.wish.update({
      where: { id: wishId, weddingId: wedding.id },
      data: { isApproved },
      select: WISH_SELECT,
    });
    await invalidateCache(`wedding:public:${wedding.slug}`);
    return apiOk(toWishRecord(wish));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id, wishId } = await context.params;
    const { wedding, denied } = await authorizeWedding(id);
    if (denied) return denied;

    await prisma.wish.delete({ where: { id: wishId, weddingId: wedding.id } });
    await invalidateCache(`wedding:public:${wedding.slug}`);
    return apiOk({ id: wishId });
  } catch (error) {
    return handleApiError(error);
  }
}
