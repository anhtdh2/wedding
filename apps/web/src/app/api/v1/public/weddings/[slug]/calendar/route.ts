import { buildEventUid, buildIcsFile, toCalendarEntry } from "@happywed/themes";
import { apiError, handleApiError } from "@/lib/api-response";
import { loadInvitation } from "@/lib/invitation";

/** The `.ics` file of one ceremony. `?event=` is its position in the invitation's list. */
export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const invitation = await loadInvitation(slug);
    if (!invitation?.content) {
      return apiError("NOT_FOUND", "Không tìm thấy thiệp cưới.", 404);
    }

    const index = Number(new URL(request.url).searchParams.get("event") ?? 0);
    const event = invitation.content.events[index];
    const { groomName, brideName } = invitation.content.heroData;
    const entry = event && toCalendarEntry(event, `${groomName} & ${brideName}`);
    if (!entry) return apiError("NOT_FOUND", "Không tìm thấy lễ cưới này.", 404);

    // A stable UID lets a second download update the same calendar entry instead of adding another
    return new Response(buildIcsFile(entry, buildEventUid(invitation.slug, index)), {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${invitation.slug}-${index + 1}.ics"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
