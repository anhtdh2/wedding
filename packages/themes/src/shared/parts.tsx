"use client";

import * as React from "react";
import { CalendarPlus, Download, MapPin } from "lucide-react";
import type { WeddingContent } from "../schema";
import { buildEventUid, buildGoogleCalendarUrl, buildIcsFile, toCalendarEntry, type CalendarEntry } from "./calendar";
import { useInvitation } from "./invitation-context";
import type { Guestbook } from "./use-guestbook";

/*
 * Behavior the themes share. Each part takes its looks from the theme through class names, so no two
 * themes have to look alike.
 */

type CeremonyEvent = WeddingContent["events"][number];
type GalleryImage = WeddingContent["gallery"][number];

export interface IndexedEvent {
  event: CeremonyEvent;
  /** Position in the couple's full list, which is how the calendar download finds it. */
  index: number;
}

type SideFilterValue = "ALL" | CeremonyEvent["side"];

const SIDE_FILTERS: Array<{ value: SideFilterValue; label: string }> = [
  { value: "ALL", label: "Cả hai lễ" },
  { value: "BRIDE", label: "Nhà Gái" },
  { value: "GROOM", label: "Nhà Trai" },
];

/** The ceremonies to show, plus the filter for guests of an invitation shared by both families. */
export function useCeremonies(): {
  events: IndexedEvent[];
  filter: { value: SideFilterValue; setValue: (value: SideFilterValue) => void } | null;
} {
  const { data } = useInvitation();
  const [side, setSide] = React.useState<SideFilterValue>("ALL");

  const all = data.events.map((event, index) => ({ event, index }));
  if (data.ceremonyMode !== "COMBINED") {
    const only = data.ceremonyMode === "GROOM_ONLY" ? "GROOM" : "BRIDE";
    return { events: all.filter(({ event }) => event.side === only), filter: null };
  }

  const hasBothSides = new Set(data.events.map((event) => event.side)).size > 1;
  if (!hasBothSides) return { events: all, filter: null };
  return {
    events: side === "ALL" ? all : all.filter(({ event }) => event.side === side),
    filter: { value: side, setValue: setSide },
  };
}

interface SideFilterProps {
  filter: ReturnType<typeof useCeremonies>["filter"];
  className: string;
  tabClassName: string;
  activeClassName: string;
  idleClassName: string;
}

export function SideFilter({
  filter,
  className,
  tabClassName,
  activeClassName,
  idleClassName,
}: SideFilterProps) {
  if (!filter) return null;
  return (
    <div role="group" aria-label="Chọn lễ" className={className}>
      {SIDE_FILTERS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={filter.value === value}
          onClick={() => filter.setValue(value)}
          className={`min-h-11 text-sm transition-colors ${tabClassName} ${
            filter.value === value ? activeClassName : idleClassName
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function saveIcsFile(content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "thiep-cuoi.ics";
  link.click();
  URL.revokeObjectURL(url);
}

/** Downloads one ceremony, given by its place in the couple's list, as a calendar file. */
export function IcsLink({
  entry,
  index,
  className,
  children,
}: {
  entry: CalendarEntry;
  index: number;
  className: string;
  children: React.ReactNode;
}) {
  const { slug } = useInvitation();
  // iOS and the Zalo browser open a calendar file from a real address, but not from a blob
  if (slug) {
    return (
      <a href={`/api/v1/public/weddings/${encodeURIComponent(slug)}/calendar?event=${index}`} className={className}>
        {children}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={() => saveIcsFile(buildIcsFile(entry, buildEventUid("preview", index)))}
      className={className}
    >
      {children}
    </button>
  );
}

/** Directions and "add to calendar" for one ceremony. */
export function EventActions({
  event,
  index,
  className,
  linkClassName,
}: IndexedEvent & { className: string; linkClassName: string }) {
  const { data } = useInvitation();
  const entry = toCalendarEntry(event, `${data.heroData.groomName} & ${data.heroData.brideName}`);
  const itemClassName = `inline-flex min-h-11 items-center gap-1.5 text-sm ${linkClassName}`;

  return (
    <div className={className}>
      {event.mapsUrl && (
        <a href={event.mapsUrl} target="_blank" rel="noreferrer" className={itemClassName}>
          <MapPin className="h-4 w-4" /> Chỉ đường
        </a>
      )}
      {entry && (
        <a
          href={buildGoogleCalendarUrl(entry)}
          target="_blank"
          rel="noreferrer"
          className={itemClassName}
        >
          <CalendarPlus className="h-4 w-4" /> Google Calendar
        </a>
      )}
      {entry && (
        <IcsLink entry={entry} index={index} className={itemClassName}>
          <Download className="h-4 w-4" /> Tải lịch (.ics)
        </IcsLink>
      )}
    </div>
  );
}

const ASPECT_CLASSES: Record<GalleryImage["aspectRatio"], string> = {
  portrait: "aspect-[3/4]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
};

/** An album photo that opens the lightbox. `isLarge` loads the full photo instead of the thumbnail. */
export function PhotoButton({
  image,
  index,
  isLarge = false,
  className = "",
}: {
  image: GalleryImage;
  index: number;
  isLarge?: boolean;
  className?: string;
}) {
  const { openPhoto } = useInvitation();
  return (
    <button
      type="button"
      onClick={() => openPhoto(index)}
      aria-label={`Xem ảnh ${index + 1}${image.caption ? `: ${image.caption}` : ""}`}
      className={`block cursor-zoom-in overflow-hidden bg-(--hw-surface) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--hw-accent) ${ASPECT_CLASSES[image.aspectRatio]} ${className}`}
    >
      <img
        src={isLarge ? image.url : (image.thumbUrl ?? image.url)}
        alt={image.caption || "Ảnh cưới"}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </button>
  );
}

export function GuestbookForm({
  book,
  className,
  fieldClassName,
  buttonClassName,
}: {
  book: Guestbook;
  className: string;
  fieldClassName: string;
  buttonClassName: string;
}) {
  // 16px text: iOS zooms the page into smaller fields
  const inputClassName = `w-full bg-transparent text-base outline-none placeholder:text-(--hw-muted) focus:border-(--hw-accent) ${fieldClassName}`;
  return (
    <form noValidate onSubmit={book.submit} className={className}>
      <input
        maxLength={100}
        autoComplete="name"
        value={book.name}
        onChange={(event) => book.setName(event.target.value)}
        aria-label="Tên của bạn"
        placeholder="Tên của bạn"
        className={inputClassName}
      />
      <textarea
        rows={3}
        autoComplete="off"
        maxLength={500}
        value={book.message}
        onChange={(event) => book.setMessage(event.target.value)}
        aria-label="Lời chúc"
        placeholder="Lời chúc gửi cô dâu và chú rể"
        className={inputClassName}
      />
      <p role="status" className="text-sm text-(--hw-accent) empty:hidden">
        {book.notice}
      </p>
      <button
        type="submit"
        disabled={book.isSending}
        className={`min-h-11 text-sm font-medium disabled:opacity-60 ${buttonClassName}`}
      >
        {book.isSending ? "Đang gửi..." : "Gửi lời chúc"}
      </button>
    </form>
  );
}
