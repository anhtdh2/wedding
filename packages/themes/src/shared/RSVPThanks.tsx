"use client";

import * as React from "react";
import { CalendarPlus, MapPin } from "lucide-react";
import type { CeremonyMode, WeddingContent } from "../schema";
import { buildGoogleCalendarUrl, toCalendarEntry } from "./calendar";
import { useInvitation } from "./invitation-context";
import { IcsLink } from "./parts";
import { Seal } from "./Seal";

export type RsvpStatus = "ATTENDING" | "NOT_ATTENDING" | "MAYBE";
export type AttendingSide = "GROOM" | "BRIDE" | "BOTH";

type CeremonyEvent = WeddingContent["events"][number];

const MODE_SIDES: Record<CeremonyMode, AttendingSide> = {
  COMBINED: "BOTH",
  GROOM_ONLY: "GROOM",
  BRIDE_ONLY: "BRIDE",
};

/** The parties a guest said yes to, with their place in the couple's list. */
export function getAttendedEvents(
  { events, ceremonyMode }: Pick<WeddingContent, "events" | "ceremonyMode">,
  side: AttendingSide,
): Array<{ event: CeremonyEvent; index: number }> {
  const all = events.map((event, index) => ({ event, index }));
  const wanted = ceremonyMode === "COMBINED" ? side : MODE_SIDES[ceremonyMode];
  const attended = all.filter(({ event }) => wanted === "BOTH" || event.side === wanted);
  // Both families may share one party, listed under the other side
  return attended.length > 0 ? attended : all;
}

/** The couple's own map link, or a search for the address they wrote. */
export function getDirectionsUrl({ mapsUrl, venueName, address }: CeremonyEvent): string | null {
  if (mapsUrl) return mapsUrl;
  const place = [venueName, address].filter(Boolean).join(", ");
  return place ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: place })}` : null;
}

const BUTTON =
  "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium whitespace-nowrap";

function AttendedEvent({ event, index }: { event: CeremonyEvent; index: number }) {
  const { groomName, brideName } = useInvitation().data.heroData;
  const entry = toCalendarEntry(event, `${groomName} & ${brideName}`);
  const directionsUrl = getDirectionsUrl(event);
  // Apple's calendar opens the file at once; elsewhere Google Calendar is the one that needs no download
  const prefersFile = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  const mainClassName = `${BUTTON} bg-(--hw-primary) text-(--hw-on-primary) ring-1 ring-(--hw-accent)/50`;
  const otherClassName = "py-2 text-xs text-(--hw-muted) underline underline-offset-4";
  const mainLabel = (
    <>
      <CalendarPlus className="h-4 w-4 shrink-0" /> Lưu vào lịch
    </>
  );

  return (
    <li className="border-t border-(--hw-text)/15 pt-4">
      <p className="hw-display text-xl leading-snug">{event.title}</p>
      <p className="mt-1 text-sm leading-relaxed text-(--hw-muted)">
        {[event.timeLabel, event.venueName].filter(Boolean).join(", ")}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {entry &&
          (prefersFile ? (
            <IcsLink entry={entry} index={index} className={mainClassName}>
              {mainLabel}
            </IcsLink>
          ) : (
            <a href={buildGoogleCalendarUrl(entry)} target="_blank" rel="noreferrer" className={mainClassName}>
              {mainLabel}
            </a>
          ))}
        {directionsUrl && (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className={`${BUTTON} border border-(--hw-text)/30`}
          >
            <MapPin className="h-4 w-4 shrink-0" /> Xem đường đi
          </a>
        )}
      </div>
      {entry &&
        (prefersFile ? (
          <a href={buildGoogleCalendarUrl(entry)} target="_blank" rel="noreferrer" className={`inline-block ${otherClassName}`}>
            Hoặc lưu vào Google Calendar
          </a>
        ) : (
          <IcsLink entry={entry} index={index} className={otherClassName}>
            Hoặc tải tệp lịch (.ics)
          </IcsLink>
        ))}
    </li>
  );
}

/** What a guest sees right after answering, in the colors of the invitation. */
export function RSVPThanks({
  guestName,
  status,
  side,
  isTrial,
  onEdit,
}: {
  guestName: string;
  status: RsvpStatus;
  side: AttendingSide;
  /** Nothing was sent, because this is a sample or a draft. */
  isTrial: boolean;
  onEdit: () => void;
}) {
  const { data } = useInvitation();
  const couple = `${data.heroData.groomName} & ${data.heroData.brideName}`;
  const message: Record<RsvpStatus, string> = {
    ATTENDING: `${couple} rất vui được đón bạn. Lưu lại ngày giờ và đường đi cho khỏi quên nhé.`,
    MAYBE: "Khi nào sắp xếp được, bạn mở lại thiệp này và báo giúp nhé.",
    NOT_ATTENDING: `${couple} rất tiếc vì chưa gặp được bạn dịp này. Bạn vẫn có thể để lại lời chúc trong thiệp.`,
  };

  return (
    <div role="status">
      <div className="text-center">
        <Seal motif="wreath" className="mx-auto h-18 w-18" />
        <h3 id="hw-rsvp-title" className="mt-3">
          <span className="block text-base text-(--hw-muted)">Cảm ơn </span>
          <span className="hw-display block text-3xl leading-snug text-balance break-words">{guestName.trim()}</span>
        </h3>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-pretty text-(--hw-muted)">{message[status]}</p>
        {isTrial && (
          <p className="mt-3 rounded-xl bg-(--hw-text)/10 px-3 py-2 text-xs">
            Đây là bản xem thử nên chưa lưu câu trả lời.
          </p>
        )}
      </div>
      {status === "ATTENDING" && (
        <ul className="mt-5 space-y-4">
          {getAttendedEvents(data, side).map((item) => (
            <AttendedEvent key={item.index} {...item} />
          ))}
        </ul>
      )}
      <p className="mt-4 text-center">
        <button type="button" onClick={onEdit} className="min-h-11 px-3 text-sm underline underline-offset-4">
          Sửa câu trả lời
        </button>
      </p>
    </div>
  );
}
