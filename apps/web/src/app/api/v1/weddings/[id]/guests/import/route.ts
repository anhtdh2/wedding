import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiOk, handleApiError } from "@/lib/api-response";
import { createGuestCode } from "@/lib/guest-code";
import { guestInputSchema } from "@/lib/guest-input";
import { authorizeWedding } from "@/lib/wedding-access";

const guestImportSchema = z.object({ guests: z.array(guestInputSchema).min(1).max(500) });

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { wedding, denied } = await authorizeWedding((await context.params).id);
    if (denied) return denied;

    const { guests } = guestImportSchema.parse(await request.json());
    const { count } = await prisma.guest.createMany({
      data: guests.map(({ code, ...guest }) => ({
        ...guest,
        code: code || createGuestCode(guest.name),
        weddingId: wedding.id,
      })),
      // A code already in the list means that guest was imported before
      skipDuplicates: true,
    });
    return apiOk({ importedCount: count, skippedCount: guests.length - count }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
