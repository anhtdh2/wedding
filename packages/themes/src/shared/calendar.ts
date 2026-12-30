import type { WeddingContent } from "../schema";

type CeremonyEvent = WeddingContent["events"][number];

export interface CalendarEntry {
  title: string;
  start: Date;
  end: Date;
  location: string;
  description: string;
}

const DEFAULT_DURATION_MS = 3 * 60 * 60 * 1000;
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const MAX_LINE_BYTES = 75;

/** Null when the stored date cannot be read. */
export function toCalendarEntry(event: CeremonyEvent, coupleName: string): CalendarEntry | null {
  const start = new Date(event.dateIso);
  if (Number.isNaN(start.getTime())) return null;
  return {
    title: `${event.title}: ${coupleName}`,
    start,
    end: new Date(start.getTime() + DEFAULT_DURATION_MS),
    location: [event.venueName, event.address].filter(Boolean).join(", "),
    description: [
      event.timeLabel,
      event.lunarDateLabel && `Tức ngày ${event.lunarDateLabel}`,
      event.mapsUrl,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

/** `20271121T110000Z` */
function toUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

export function buildGoogleCalendarUrl(entry: CalendarEntry): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: entry.title,
    dates: `${toUtcStamp(entry.start)}/${toUtcStamp(entry.end)}`,
    location: entry.location,
    details: entry.description,
    ctz: "Asia/Ho_Chi_Minh",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
}

/** RFC 5545 §3.1: at most 75 bytes a line, never cutting through a multi-byte letter. */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = "";
  let lineBytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (lineBytes + size > MAX_LINE_BYTES) {
      folded += "\r\n ";
      lineBytes = 1;
    }
    folded += character;
    lineBytes += size;
  }
  return folded;
}

export function buildIcsFile(entry: CalendarEntry, uid: string, createdAt = new Date()): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HappyWed//Wedding Invitation//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toUtcStamp(createdAt)}`,
    `DTSTART:${toUtcStamp(entry.start)}`,
    `DTEND:${toUtcStamp(entry.end)}`,
    `SUMMARY:${escapeIcsText(entry.title)}`,
    `LOCATION:${escapeIcsText(entry.location)}`,
    `DESCRIPTION:${escapeIcsText(entry.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map((line) => `${foldIcsLine(line)}\r\n`)
    .join("");
}

const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

export interface VietnamDateParts {
  weekday: string;
  day: string;
  month: string;
  year: string;
  /** `HH:mm` */
  time: string;
}

/** An ISO date as read on a calendar and clock in Vietnam; null when it cannot be read. */
export function getVietnamDateParts(iso: string): VietnamDateParts | null {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return null;
  const local = new Date(time + VIETNAM_OFFSET_MS);
  const [year, month, day] = local.toISOString().slice(0, 10).split("-") as [string, string, string];
  return {
    weekday: WEEKDAYS[local.getUTCDay()]!,
    day,
    month,
    year,
    time: local.toISOString().slice(11, 16),
  };
}
