import { prisma } from "@happywed/database";
import { apiOk, handleApiError } from "@/lib/api-response";
import { authorizeWedding } from "@/lib/wedding-access";
import { toWishRecord, WISH_SELECT } from "@/lib/wishes";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { wedding, denied } = await authorizeWedding((await context.params).id);
    if (denied) return denied;

    const wishes = await prisma.wish.findMany({
      where: { weddingId: wedding.id },
      select: WISH_SELECT,
      orderBy: { createdAt: "desc" },
    });
    return apiOk(wishes.map(toWishRecord));
  } catch (error) {
    return handleApiError(error);
  }
}
