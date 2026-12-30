import { prisma } from "@happywed/database";
import { apiError } from "./api-response";
import { requireSession } from "./auth";

/** The wedding, or the error response to send when the caller may not manage it. */
export async function authorizeWedding(id: string) {
  const session = await requireSession();
  if (!session) return { denied: apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401) };

  const wedding = await prisma.wedding.findUnique({
    where: { id },
    select: { id: true, slug: true, userId: true },
  });
  if (!wedding) return { denied: apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404) };
  if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
    return { denied: apiError("FORBIDDEN", "Bạn không có quyền quản lý thiệp này.", 403) };
  }
  return { wedding };
}
