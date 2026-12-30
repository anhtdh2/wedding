import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { cleanOrphanMedia, findOrphanMedia, summarizeOrphans } from "@/lib/orphan-cleanup";

const MAX_LISTED = 100;

export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    const orphans = await findOrphanMedia();
    return apiOk({ ...summarizeOrphans(orphans), items: orphans.slice(0, MAX_LISTED) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    return apiOk(await cleanOrphanMedia());
  } catch (error) {
    return handleApiError(error);
  }
}
