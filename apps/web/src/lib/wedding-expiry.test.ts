import assert from "node:assert/strict";
import { test } from "node:test";
import { computeWeddingExpiry, getRetentionLabel } from "./wedding-expiry";

const APPROVED_AT = new Date("2027-03-10T02:00:00.000Z");

function makeContent(dates: string[], weddingDateIso = "2027-11-21T18:00:00+07:00") {
  return { heroData: { weddingDateIso }, events: dates.map((dateIso) => ({ dateIso })) };
}

const toIso = (tier: string, content: unknown) =>
  computeWeddingExpiry(tier, APPROVED_AT, content)?.toISOString() ?? null;

test("Signature: two years from the last ceremony, whatever order they are stored in", () => {
  const content = makeContent(["2027-11-21T18:00:00+07:00", "2027-11-20T09:00:00+07:00"]);
  assert.equal(toIso("SIGNATURE", content), "2029-11-21T11:00:00.000Z");
});

test("Signature: two years from the approval when the wedding is already over", () => {
  assert.equal(toIso("SIGNATURE", makeContent(["2026-05-01T10:00:00+07:00"])), "2029-03-10T02:00:00.000Z");
});

test("Signature: the date on the cover stands in for ceremonies without one", () => {
  assert.equal(toIso("SIGNATURE", makeContent([])), "2029-11-21T11:00:00.000Z");
  assert.equal(toIso("SIGNATURE", makeContent(["", "chưa rõ"])), "2029-11-21T11:00:00.000Z");
});

test("Signature: content that cannot be read still gives two years from the approval", () => {
  for (const content of [null, "x", {}, { events: "x" }, { events: [null], heroData: null }]) {
    assert.equal(toIso("SIGNATURE", content), "2029-03-10T02:00:00.000Z");
  }
});

test("Signature: a wedding on 29 February keeps its full two years", () => {
  assert.equal(
    toIso("SIGNATURE", makeContent(["2028-02-29T10:00:00+07:00"])),
    "2030-03-01T03:00:00.000Z",
  );
});

test("Couture, drafts and unknown packages never expire", () => {
  for (const tier of ["COUTURE", "FREE", "GOLD"]) {
    assert.equal(toIso(tier, makeContent(["2020-01-01T10:00:00+07:00"])), null);
  }
});

test("the label says until when, in Vietnamese time", () => {
  // 18:30 UTC is already the next day in Vietnam
  const expiresAt = "2099-11-20T18:30:00.000Z";
  assert.equal(getRetentionLabel({ packageTier: "SIGNATURE", expiresAt }), "Giữ đến 21/11/2099");
  assert.equal(
    getRetentionLabel({ packageTier: "SIGNATURE", expiresAt: new Date("2020-01-02T00:00:00Z") }),
    "Đã hết hạn lưu 02/01/2020",
  );
  assert.equal(getRetentionLabel({ packageTier: "COUTURE", expiresAt: null }), "Lưu mãi mãi");
  assert.equal(getRetentionLabel({ packageTier: "FREE", expiresAt: null }), null);
});
