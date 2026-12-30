import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCsv, parseCsv } from "./csv";
import { createGuestCode } from "./guest-code";
import { buildGuestCsv, parseGuestCsv, SAMPLE_GUEST_CSV } from "./guest-csv";
import { guestInputSchema, guestUpdateSchema } from "./guest-input";
import { computeGuestStats, normalizeGuestGroup, type GuestRecord } from "./guests";
import { buildGuestLink, DEFAULT_INVITE_TEMPLATE, formatInviteMessage } from "./invite-message";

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

test("seats: BOTH counts at each party but once in the total", () => {
  const stats = computeGuestStats([
    makeGuest({ rsvpStatus: "ATTENDING", attendingCount: 2, sideAttending: "GROOM" }),
    makeGuest({ rsvpStatus: "ATTENDING", attendingCount: 3, sideAttending: "BRIDE" }),
    makeGuest({ rsvpStatus: "ATTENDING", attendingCount: 4, sideAttending: "BOTH" }),
  ]);
  assert.equal(stats.expectedSeatsTotal, 9);
  assert.equal(stats.expectedSeatsGroom, 6);
  assert.equal(stats.expectedSeatsBride, 7);
});

test("seats: only guests who said yes are counted", () => {
  const stats = computeGuestStats([
    makeGuest({ rsvpStatus: "ATTENDING", attendingCount: 2, sideAttending: null }),
    makeGuest({ rsvpStatus: "MAYBE", attendingCount: 5, sideAttending: "BOTH" }),
    makeGuest({ rsvpStatus: "NOT_ATTENDING", attendingCount: 5, sideAttending: "GROOM" }),
    makeGuest({ attendingCount: 5 }),
  ]);
  // A guest who never chose a side may come to either party, so both keep a seat
  assert.equal(stats.expectedSeatsTotal, 2);
  assert.equal(stats.expectedSeatsGroom, 2);
  assert.equal(stats.expectedSeatsBride, 2);
});

test("stats: replies, opened links and notes", () => {
  const stats = computeGuestStats([
    makeGuest({ rsvpStatus: "ATTENDING", note: "1 suất chay", openedAt: "2027-01-01T00:00:00Z" }),
    makeGuest({ rsvpStatus: "MAYBE", note: "  ", openedAt: "2027-01-01T00:00:00Z" }),
    makeGuest({ rsvpStatus: "NOT_ATTENDING", note: "Tiếc quá" }),
    makeGuest(),
  ]);
  assert.deepEqual(
    { ...stats, expectedSeatsTotal: 0, expectedSeatsGroom: 0, expectedSeatsBride: 0 },
    {
      totalInvited: 4,
      openedCount: 2,
      attendingCount: 1,
      notAttendingCount: 1,
      maybeCount: 1,
      pendingCount: 1,
      expectedSeatsTotal: 0,
      expectedSeatsGroom: 0,
      expectedSeatsBride: 0,
      dietaryNotesCount: 1,
    },
  );
  assert.equal(computeGuestStats([]).totalInvited, 0);
});

test("csv: reads quotes, commas and line breaks inside cells", () => {
  assert.deepEqual(parseCsv('\uFEFFa,"b, ""c""\nd",e\r\n\r\n,,\r\nf,g'), [
    ["a", 'b, "c"\nd', "e"],
    ["f", "g"],
  ]);
  assert.deepEqual(parseCsv(""), []);
});

test("csv import: header in any order, accents and `;` from Vietnamese Excel", () => {
  const { guests, skippedCount } = parseGuestCsv(
    '\uFEFFNhóm;SĐT;Tên khách mời\r\nnhà trai;912345678;"Cô Hạnh; chú Bình"\r\nBạn bè;;\r\n;0987;Đỗ Thị Ánh',
  );
  assert.deepEqual(guests, [
    { name: "Cô Hạnh; chú Bình", phone: "0912345678", group: "NHÀ TRAI", code: undefined },
    { name: "Đỗ Thị Ánh", phone: "0987", group: undefined, code: undefined },
  ]);
  assert.equal(skippedCount, 1);
});

test("csv import: works without a header, and with our own sample", () => {
  assert.deepEqual(parseGuestCsv("Anh Tuấn,0912345678,Đồng nghiệp").guests, [
    { name: "Anh Tuấn", phone: "0912345678", group: "Đồng nghiệp", code: undefined },
  ]);
  const sample = parseGuestCsv(SAMPLE_GUEST_CSV);
  assert.equal(sample.guests.length, 3);
  assert.equal(sample.guests[1]!.name, "Cô Hạnh, chú Bình");
  assert.equal(sample.guests[2]!.code, "ban-dai-hoc");
});

test("csv export: BOM, quoting and no runnable formula", () => {
  const csv = buildGuestCsv([
    makeGuest({ name: "=CMD(\"calc\",'A1')", phone: "+84912345678", note: "@SUM(1+1)" }),
    makeGuest({ name: 'Nguyễn "Tí", Đà Nẵng', group: "-1+1", note: " =1+1" }),
  ]);
  assert.ok(csv.startsWith("\uFEFFTên khách mời,"));
  assert.ok(csv.includes(`"'=CMD(""calc"",'A1')",'+84912345678`));
  assert.ok(csv.includes('"Nguyễn ""Tí"", Đà Nẵng"'));

  const cells = parseCsv(csv).flat();
  assert.ok(cells.includes("'@SUM(1+1)"));
  assert.ok(cells.includes("'-1+1"));
  for (const cell of cells) assert.doesNotMatch(cell, /^\s*[=+\-@]/);
});

test("csv export: tabs and line breaks cannot smuggle a formula in", () => {
  assert.equal(buildCsv([["\t=1+1", "a\nb"]]), '\uFEFF"\'\t=1+1","a\nb"\r\n');
});

test("csv export: a file we wrote can be imported again unchanged", () => {
  const { guests } = parseGuestCsv(
    buildGuestCsv([makeGuest({ name: "Cô Hạnh", phone: "+84912345678", group: "NHÀ GÁI" })]),
  );
  assert.deepEqual(guests, [
    { name: "Cô Hạnh", phone: "+84912345678", group: "NHÀ GÁI", code: "co-hanh" },
  ]);
});

test("Zalo message: fills every variable, every time it appears", () => {
  const values = {
    guestName: "Anh Tuấn & Gia đình",
    coupleName: "Tuấn Kiệt & Minh Anh",
    link: buildGuestLink("https://happywed.vn", "minh-anh-tuan-kiet", "anh-tuan-01"),
  };
  assert.equal(values.link, "https://happywed.vn/minh-anh-tuan-kiet?g=anh-tuan-01");
  assert.equal(
    formatInviteMessage("{guestName} ơi, {coupleName} mời {guestName}: {link} {other}", values),
    "Anh Tuấn & Gia đình ơi, Tuấn Kiệt & Minh Anh mời Anh Tuấn & Gia đình: https://happywed.vn/minh-anh-tuan-kiet?g=anh-tuan-01 {other}",
  );
  const message = formatInviteMessage(DEFAULT_INVITE_TEMPLATE, values);
  for (const value of Object.values(values)) assert.ok(message.includes(value));
  assert.doesNotMatch(message, /[{}]/);
});

test("Zalo message: a name that looks like a variable or `$&` stays as typed", () => {
  const values = { guestName: "{link} $& $1", coupleName: "A & B", link: "https://x.vn" };
  assert.equal(formatInviteMessage("{guestName}", values), "{link} $& $1");
});

test("guest input: cleans text, normalizes the group, refuses an empty name", () => {
  assert.deepEqual(
    guestInputSchema.parse({ name: " <b>Cô  Hạnh</b> ", phone: "", group: "nha gai", code: "Cô Hạnh" }),
    { name: "Cô Hạnh", phone: null, group: "NHÀ GÁI", code: "co-hanh" },
  );
  assert.equal(guestInputSchema.safeParse({ name: "<b></b>" }).success, false);
  assert.equal(guestUpdateSchema.safeParse({ code: "!!!" }).success, false);
  assert.equal(guestUpdateSchema.safeParse({ attendingCount: 0 }).success, false);
  assert.deepEqual(guestUpdateSchema.parse({ rsvpStatus: null, weddingId: "other" }), {
    rsvpStatus: null,
  });
});

test("guest group and code helpers", () => {
  assert.equal(normalizeGuestGroup(" Bạn Bè "), "BẠN BÈ");
  assert.equal(normalizeGuestGroup("Đồng nghiệp"), "Đồng nghiệp");
  assert.equal(normalizeGuestGroup("  "), null);
  assert.match(createGuestCode("Cô Hạnh"), /^co-hanh-[a-z0-9]{6}$/);
  assert.match(createGuestCode("!!!"), /^khach-[a-z0-9]{6}$/);
  assert.notEqual(createGuestCode("Cô Hạnh"), createGuestCode("Cô Hạnh"));
});
