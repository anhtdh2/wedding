import assert from "node:assert/strict";
import { test } from "node:test";
import { createDefaultWeddingContent } from "@happywed/themes";
import {
  createEvent,
  describeEventDate,
  isHeroDateInSync,
  syncHeroDateWithMainEvent,
  updateEvent,
  updateHeroDate,
} from "./wedding-events";

const content = createDefaultWeddingContent({ groomName: "Tuấn Kiệt", brideName: "Minh Anh" });
const [BRIDE, GROOM] = [0, 1];

test("describeEventDate fills in the weekday and the lunar date", () => {
  assert.deepEqual(describeEventDate("2027-11-20T09:00"), {
    dateIso: "2027-11-20T09:00:00+07:00",
    timeLabel: "09:00 — Thứ Bảy, 20/11/2027",
    lunarDateLabel: "23 tháng 10 năm Đinh Mùi",
  });
  // Lunar New Year 2026, and the leap sixth month of 2025
  assert.equal(describeEventDate("2026-02-17T08:00")?.lunarDateLabel, "1 tháng 1 năm Bính Ngọ");
  assert.equal(
    describeEventDate("2025-07-25T08:00")?.lunarDateLabel,
    "1 tháng 6 nhuận năm Ất Tỵ",
  );
  assert.equal(describeEventDate(""), null);
});

test("moving the main ceremony moves the cover date", () => {
  const next = updateEvent(content, GROOM!, describeEventDate("2028-01-08T17:30")!);
  assert.equal(next.heroData.weddingDateIso, "2028-01-08T17:30:00+07:00");
  assert.equal(next.heroData.weddingDateLabel, "08 . 01 . 2028");
});

test("moving the other ceremony leaves the cover date alone", () => {
  const next = updateEvent(content, BRIDE!, describeEventDate("2028-01-07T09:00")!);
  assert.equal(next.heroData, content.heroData);
});

test("changing the cover date moves the main ceremony and its lunar date", () => {
  const next = updateHeroDate(content, "2028-01-08T17:30");
  assert.equal(next.events[GROOM!]?.timeLabel, "17:30 — Thứ Bảy, 08/01/2028");
  assert.equal(next.events[GROOM!]?.lunarDateLabel, "12 tháng 12 năm Đinh Mùi");
  assert.equal(next.events[BRIDE!], content.events[BRIDE!]);
});

test("dates that already differ stay independent until synced", () => {
  const brideOnly = { ...content, ceremonyMode: "BRIDE_ONLY" as const };
  assert.equal(isHeroDateInSync(brideOnly), false);
  assert.equal(updateHeroDate(brideOnly, "2028-01-08T17:30").events, brideOnly.events);

  const synced = syncHeroDateWithMainEvent(brideOnly);
  assert.ok(isHeroDateInSync(synced));
  assert.equal(synced.heroData.weddingDateIso, "2027-11-20T09:00:00+07:00");
});

test("a new ceremony starts on the cover date", () => {
  const event = createEvent(content, "BRIDE");
  assert.equal(event.dateIso, content.heroData.weddingDateIso);
  assert.equal(event.lunarDateLabel, "24 tháng 10 năm Đinh Mùi");
});
