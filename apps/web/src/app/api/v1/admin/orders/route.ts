import { z } from "zod";
import { findAdminOrders, parsePageNumber } from "@/lib/admin-data";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/orders";

const statusSchema = z.enum(ORDER_STATUSES).optional();

/** `?status=WAITING_VERIFY&q=HW849201&page=2`; `q` matches the order code or the email. */
export async function GET(request: Request) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    const { searchParams } = new URL(request.url);
    return apiOk(
      await findAdminOrders({
        status: statusSchema.parse(searchParams.get("status") || undefined),
        query: (searchParams.get("q") ?? "").trim(),
        page: parsePageNumber(searchParams.get("page")),
      }),
    );
  } catch (error) {
    return handleApiError(error);
  }
}
