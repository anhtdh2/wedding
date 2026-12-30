import { findAdminWeddings, parsePageNumber } from "@/lib/admin-data";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

/** `?q=duc-huy&page=2`; `q` matches the slug, either name or the owner's email. */
export async function GET(request: Request) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    const { searchParams } = new URL(request.url);
    return apiOk(
      await findAdminWeddings({
        query: (searchParams.get("q") ?? "").trim(),
        page: parsePageNumber(searchParams.get("page")),
      }),
    );
  } catch (error) {
    return handleApiError(error);
  }
}
