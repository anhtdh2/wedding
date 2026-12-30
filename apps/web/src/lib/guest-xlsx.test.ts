import assert from "node:assert/strict";
import { test } from "node:test";
import readExcelFile from "read-excel-file/node";
import { buildGuestWorkbook, GUEST_SHEET_NAME, SUMMARY_SHEET_NAME } from "./guest-xlsx";
import type { GuestRecord } from "./guests";

const OPTIONS = {
  origin: "https://happywed.vn",
  slug: "tuan-kiet-minh-anh",
  coupleName: "Tuấn Kiệt & Minh Anh",
};

function makeGuest(patch: Partial<GuestRecord> = {}): GuestRecord {
  return {
    id: "g1",
    code: "co-hanh",
    name: "Cô Hạnh",
    phone: null,
    group: null,
    rsvpStatus: null,
    attendingCount: 1,
    sideAttending: null,
    note: null,
    openedAt: null,
    createdAt: "2027-01-01T00:00:00.000Z",
    ...patch,
  };
}

async function readBack(guests: GuestRecord[]) {
  const sheets = await readExcelFile(await buildGuestWorkbook(guests, OPTIONS));
  assert.deepEqual(
    sheets.map((sheet) => sheet.sheet),
    [GUEST_SHEET_NAME, SUMMARY_SHEET_NAME],
  );
  return { guestRows: sheets[0]!.data, summaryRows: sheets[1]!.data };
}

test("xlsx: one row per guest under the Vietnamese header", async () => {
  const { guestRows } = await readBack([
    makeGuest({
      phone: "0912345678",
      group: "NHÀ GÁI",
      rsvpStatus: "ATTENDING",
      attendingCount: 3,
      sideAttending: "BRIDE",
      note: "1 suất chay",
      openedAt: "2027-01-01T03:00:00.000Z",
    }),
    makeGuest({ name: "Bác Tư", code: "bac-tu", rsvpStatus: "NOT_ATTENDING", attendingCount: 5 }),
  ]);
  assert.deepEqual(guestRows[0], [
    "Tên khách",
    "Nhóm",
    "SĐT",
    "Trạng thái",
    "Số người",
    "Dự tiệc",
    "Ghi chú",
    "Đã mở thiệp",
    "Link cá nhân",
  ]);
  const [first, second] = [guestRows[1]!, guestRows[2]!];
  // The phone stays text, so Excel keeps its leading zero; the seats stay a number, so they add up
  assert.deepEqual(first.slice(0, 7), [
    "Cô Hạnh",
    "NHÀ GÁI",
    "0912345678",
    "Sẽ tham dự",
    3,
    "Tiệc Nhà Gái",
    "1 suất chay",
  ]);
  assert.match(String(first[7]), /10:00/);
  assert.equal(first[8], "https://happywed.vn/tuan-kiet-minh-anh?g=co-hanh");
  assert.equal(second[4], null);
  assert.equal(second[7], "Chưa mở");
});

test("xlsx: the summary counts seats the way the dashboard does", async () => {
  const { summaryRows } = await readBack([
    makeGuest({ rsvpStatus: "ATTENDING", attendingCount: 2, sideAttending: "GROOM", note: "Chay" }),
    makeGuest({ rsvpStatus: "ATTENDING", attendingCount: 3, sideAttending: "BRIDE" }),
    makeGuest({ rsvpStatus: "ATTENDING", attendingCount: 4, sideAttending: "BOTH" }),
    makeGuest({ rsvpStatus: "MAYBE", openedAt: "2027-01-01T00:00:00Z" }),
    makeGuest({ rsvpStatus: "NOT_ATTENDING" }),
    makeGuest(),
  ]);
  const counts = Object.fromEntries(
    summaryRows.filter((row) => typeof row[1] === "number").map((row) => [row[0], row[1]]),
  );
  assert.deepEqual(counts, {
    "Tổng mời": 6,
    "Đã mở thiệp": 1,
    Đi: 3,
    "Không đi": 1,
    "Chưa chắc": 1,
    "Chưa trả lời": 1,
    "Tổng suất dự kiến": 9,
    "Tiệc Nhà Trai": 6,
    "Tiệc Nhà Gái": 7,
    "Ghi chú ăn chay, dị ứng hoặc yêu cầu khác": 1,
  });
});

test("xlsx: no cell can run as a formula", async () => {
  const { guestRows, summaryRows } = await readBack([
    makeGuest({ name: "=CMD(\"calc\",'A1')", note: "@SUM(1+1)", group: "-1+1", phone: "+84912345678" }),
  ]);
  assert.equal(guestRows[1]![0], "'=CMD(\"calc\",'A1')");
  for (const cell of [...guestRows, ...summaryRows].flat()) {
    if (typeof cell === "string") assert.doesNotMatch(cell, /^\s*[=+\-@]/);
  }
});

test("xlsx: an empty list still opens, and markup in a name stays text", async () => {
  assert.equal((await readBack([])).guestRows.length, 1);
  const name = `<b>"Tí" & 'Tèo'</b> 🎉`;
  assert.equal((await readBack([makeGuest({ name })])).guestRows[1]![0], name);
});
