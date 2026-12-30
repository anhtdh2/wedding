import { prisma } from "@happywed/database";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { getCachedJson, setCachedJson } from "@/lib/redis";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const guestCode = searchParams.get("g")?.trim() || null;

    const cacheKey = `wedding:public:${slug}`;
    let weddingData = await getCachedJson<Record<string, unknown>>(cacheKey);

    if (!weddingData) {
      const wedding = await prisma.wedding.findUnique({
        where: { slug },
        select: {
          id: true,
          slug: true,
          status: true,
          packageTier: true,
          groomName: true,
          brideName: true,
          groomZodiac: true,
          brideZodiac: true,
          groomNguHanh: true,
          brideNguHanh: true,
          contentJson: true,
          ogImage: true,
          ogTitle: true,
          ogDescription: true,
          theme: { select: { code: true, name: true, tier: true } },
          wishes: {
            where: { isApproved: true },
            orderBy: { createdAt: "desc" },
            take: 50,
            select: { id: true, guestName: true, message: true, createdAt: true },
          },
        },
      });

      if (!wedding || wedding.status === "ARCHIVED") {
        return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
      }

      weddingData = wedding as unknown as Record<string, unknown>;
      await setCachedJson(cacheKey, weddingData, 120);
    }

    let guest: { name: string; code: string; group: string | null } | null = null;
    if (guestCode && typeof weddingData.id === "string") {
      const foundGuest = await prisma.guest.findUnique({
        where: { weddingId_code: { weddingId: weddingData.id, code: guestCode } },
        select: { id: true, name: true, code: true, group: true, openedAt: true },
      });

      if (foundGuest) {
        guest = { name: foundGuest.name, code: foundGuest.code, group: foundGuest.group };
        if (!foundGuest.openedAt) {
          prisma.guest
            .update({ where: { id: foundGuest.id }, data: { openedAt: new Date() } })
            .catch(() => undefined);
        }
      }
    }

    return apiOk({
      wedding: weddingData,
      guest,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
