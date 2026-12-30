import { prisma } from "@happywed/database";
import { handleApiError } from "@/lib/api-response";
import { buildGuestCsv } from "@/lib/guest-csv";
import { GUEST_SELECT, toGuestRecord } from "@/lib/guests";
import { authorizeWedding } from "@/lib/wedding-access";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { wedding, denied } = await authorizeWedding((await context.params).id);
    if (denied) return denied;

    const guests = await prisma.guest.findMany({
      where: { weddingId: wedding.id },
      select: GUEST_SELECT,
      orderBy: [{ group: "asc" }, { name: "asc" }],
    });
    return new Response(buildGuestCsv(guests.map(toGuestRecord)), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="khach-moi-${wedding.slug}.csv"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
