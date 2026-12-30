import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import {
  getCachedPublicWedding,
  isWeddingExpired,
  lookupPublicGuest,
} from "@/lib/public-wedding";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const guestCode = searchParams.get("g")?.trim() || null;

    const wedding = await getCachedPublicWedding(slug);
    if (!wedding) {
      return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    }

    if (isWeddingExpired(wedding)) {
      return apiError("EXPIRED", "Thiệp cưới này đã hết thời hạn lưu trữ.", 410);
    }

    const guest = guestCode ? await lookupPublicGuest(wedding.id, guestCode) : null;

    return apiOk({
      wedding,
      guest,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
