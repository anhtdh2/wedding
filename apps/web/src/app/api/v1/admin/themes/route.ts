import { findAdminThemes } from "@/lib/admin-data";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

/** Every theme, those switched off included. */
export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    return apiOk(await findAdminThemes());
  } catch (error) {
    return handleApiError(error);
  }
}
