import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildGoogleCalendarUrl,
  buildIcsFile,
  getVietnamDateParts,
  toCalendarEntry,
  type WeddingContent,
} from "@happywed/themes";

const EVENT: WeddingContent["events"][number] = {
  side: "GROOM",
  title: "Lễ Thành Hôn",
  dateIso: "2027-11-21T18:00:00+07:00",
  lunarDateLabel: "24 tháng 10 năm Đinh Mùi",
  timeLabel: "18:00 — Chủ Nhật, 21/11/2027",
  venueName: "Trung tâm Tiệc cưới; Sảnh A",
  address: "12 Lê Lợi, Quận 1",
  mapsUrl: "https://maps.app.goo.gl/abc?x=1&y=2",
};
const ENTRY = toCalendarEntry(EVENT, "Tuấn Kiệt & Minh Anh")!;
const CREATED_AT = new Date("2027-01-02T03:04:05.678Z");

function unfold(ics: string): string[] {
  return ics.replace(/\r\n /g, "").split("\r\n");
}

test("ics uses UTC times and lasts 3 hours", () => {
  const lines = unfold(buildIcsFile(ENTRY, "a@happywed.vn", CREATED_AT));
  assert.ok(lines.includes("DTSTART:20271121T110000Z"));
  assert.ok(lines.includes("DTEND:20271121T140000Z"));
  assert.ok(lines.includes("DTSTAMP:20270102T030405Z"));
  assert.ok(lines.includes("UID:a@happywed.vn"));
});

test("ics escapes special characters", () => {
  const lines = unfold(
    buildIcsFile({ ...ENTRY, title: "A\\B, C; D\r\nEND:VEVENT" }, "a@happywed.vn", CREATED_AT),
  );
  assert.ok(lines.includes("SUMMARY:A\\\\B\\, C\\; D\\nEND:VEVENT"));
  assert.ok(lines.includes("LOCATION:Trung tâm Tiệc cưới\\; Sảnh A\\, 12 Lê Lợi\\, Quận 1"));
  assert.equal(lines.filter((line) => line === "END:VEVENT").length, 1);
});

test("ics folds lines at 75 bytes without breaking Vietnamese letters", () => {
  const title = "Lễ cưới của Nguyễn Hoàng Thảo Vy và Trần Đỗ Gia Bảo ".repeat(4).trim();
  const ics = buildIcsFile({ ...ENTRY, title }, "a@happywed.vn", CREATED_AT);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(!ics.includes("\uFFFD"));
  assert.ok(unfold(ics).includes(`SUMMARY:${title}`));
});

test("Google Calendar link carries every field back unchanged", () => {
  const url = new URL(buildGoogleCalendarUrl(ENTRY));
  assert.equal(url.origin + url.pathname, "https://calendar.google.com/calendar/render");
  assert.equal(url.searchParams.get("action"), "TEMPLATE");
  assert.equal(url.searchParams.get("text"), "Lễ Thành Hôn: Tuấn Kiệt & Minh Anh");
  assert.equal(url.searchParams.get("dates"), "20271121T110000Z/20271121T140000Z");
  assert.equal(url.searchParams.get("ctz"), "Asia/Ho_Chi_Minh");
  assert.equal(url.searchParams.get("location"), "Trung tâm Tiệc cưới; Sảnh A, 12 Lê Lợi, Quận 1");
  assert.ok(url.searchParams.get("details")?.includes(EVENT.mapsUrl!));
});

test("an unreadable date gives no calendar entry", () => {
  assert.equal(toCalendarEntry({ ...EVENT, dateIso: "" }, "A & B"), null);
  assert.equal(getVietnamDateParts("not a date"), null);
});

test("date parts follow the Vietnam calendar, not the server's", () => {
  // 01:30 on Sunday in Vietnam is still Saturday in UTC
  assert.deepEqual(getVietnamDateParts("2027-11-20T18:30:00Z"), {
    weekday: "Chủ Nhật",
    day: "21",
    month: "11",
    year: "2027",
    time: "01:30",
  });
});
