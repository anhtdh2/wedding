import { loadAdminOverview } from "@/lib/admin-data";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    return apiOk(await loadAdminOverview());
  } catch (error) {
    return handleApiError(error);
  }
}
