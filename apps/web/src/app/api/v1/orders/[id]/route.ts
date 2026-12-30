import { prisma } from "@happywed/database";
import { apiOk, handleApiError } from "@/lib/api-response";
import { authorizeOrder } from "@/lib/order-access";
import { ORDER_SELECT, toOrderRecord } from "@/lib/order-records";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { order, denied } = await authorizeOrder((await context.params).id);
    if (denied) return denied;

    const details = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: ORDER_SELECT,
    });
    return apiOk(toOrderRecord(details));
  } catch (error) {
    return handleApiError(error);
  }
}
