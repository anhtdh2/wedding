import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { invalidateCache } from "@/lib/redis";

const updateStatusSchema = z.object({
  /** ARCHIVED locks the invitation: its public page answers "not found". */
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return apiError("FORBIDDEN", "Chỉ dành cho quản trị viên.", 403);

    const { id } = await context.params;
    const { status } = updateStatusSchema.parse(await request.json());
    const wedding = await prisma.wedding.update({
      where: { id },
      data: { status },
      select: { id: true, slug: true, status: true, packageTier: true },
    });
    await invalidateCache(`wedding:public:${wedding.slug}`);
    return apiOk(wedding);
  } catch (error) {
    return handleApiError(error);
  }
}
