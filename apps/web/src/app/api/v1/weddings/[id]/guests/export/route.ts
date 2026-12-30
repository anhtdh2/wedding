import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, handleApiError } from "@/lib/api-response";
import { getAppUrl } from "@/lib/app-url";
import { buildGuestCsv } from "@/lib/guest-csv";
import { buildGuestWorkbook } from "@/lib/guest-xlsx";
import { GUEST_SELECT, toGuestRecord } from "@/lib/guests";
import { authorizeWedding } from "@/lib/wedding-access";

const formatSchema = z.enum(["csv", "xlsx"]);

const CONTENT_TYPES = {
  csv: "text/csv; charset=utf-8",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
} as const;

/** `?format=xlsx` or `?format=csv`; CSV when nothing is asked for, as before. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { wedding, denied } = await authorizeWedding((await context.params).id);
    if (denied) return denied;

    const format = formatSchema.safeParse(new URL(request.url).searchParams.get("format") ?? "csv");
    if (!format.success) {
      return apiError("VALIDATION_ERROR", "Chỉ xuất được file xlsx hoặc csv.", 400);
    }

    const { groomName, brideName, guests: rows } = await prisma.wedding.findUniqueOrThrow({
      where: { id: wedding.id },
      select: {
        groomName: true,
        brideName: true,
        guests: { select: GUEST_SELECT, orderBy: [{ group: "asc" }, { name: "asc" }] },
      },
    });
    const guests = rows.map(toGuestRecord);
    const body =
      format.data === "xlsx"
        ? new Uint8Array(
            await buildGuestWorkbook(guests, {
              origin: getAppUrl(),
              slug: wedding.slug,
              coupleName: `${groomName} & ${brideName}`,
            }),
          )
        : buildGuestCsv(guests);
    return new Response(body, {
      headers: {
        "Content-Type": CONTENT_TYPES[format.data],
        "Content-Disposition": `attachment; filename="khach-moi-${wedding.slug}.${format.data}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
