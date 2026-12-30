import assert from "node:assert/strict";
import test from "node:test";
import { formatVnd } from "./format";
import {
  canApplyOrderAction,
  createOrderCode,
  formatTransferNote,
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
  type OrderAction,
} from "./orders";
import {
  canPublishTheme,
  getCheckoutLabel,
  getHighestTier,
  includesPackage,
  isThemeLocked,
} from "./package-tiers";
import { getVietnamPeriodStarts } from "./vietnam-time";

test("a Couture theme can only be published with the Couture package", () => {
  assert.equal(canPublishTheme("SIGNATURE", "COUTURE"), false);
  assert.equal(canPublishTheme("COUTURE", "COUTURE"), true);
});

test("other themes need a paid package, whichever it is", () => {
  for (const themeTier of ["STANDARD", "SIGNATURE"]) {
    assert.equal(canPublishTheme("FREE", themeTier), false);
    assert.equal(canPublishTheme("SIGNATURE", themeTier), true);
    assert.equal(canPublishTheme("COUTURE", themeTier), true);
  }
});

test("Signature can be upgraded to Couture, but no package can be bought twice", () => {
  assert.equal(includesPackage("SIGNATURE", "COUTURE"), false);
  assert.equal(includesPackage("SIGNATURE", "SIGNATURE"), true);
  assert.equal(includesPackage("COUTURE", "SIGNATURE"), true);
  assert.equal(includesPackage("something else", "SIGNATURE"), false);
});

test("the highest approved package wins, whatever the order of approval", () => {
  assert.equal(getHighestTier(["COUTURE", "SIGNATURE"]), "COUTURE");
  assert.equal(getHighestTier(["SIGNATURE"]), "SIGNATURE");
  assert.equal(getHighestTier([]), "FREE");
});

test("a live Signature invitation cannot switch to a Couture theme, a draft can", () => {
  const live = { status: "PUBLISHED", packageTier: "SIGNATURE" } as const;
  assert.equal(isThemeLocked(live, "COUTURE"), true);
  assert.equal(isThemeLocked(live, "SIGNATURE"), false);
  assert.equal(isThemeLocked({ ...live, status: "DRAFT" }, "COUTURE"), false);
  assert.equal(isThemeLocked({ ...live, packageTier: "COUTURE" }, "COUTURE"), false);
});

test("the checkout button disappears once there is nothing left to buy", () => {
  assert.equal(getCheckoutLabel({ status: "DRAFT", packageTier: "FREE" }), "Xuất bản");
  assert.equal(getCheckoutLabel({ status: "PUBLISHED", packageTier: "SIGNATURE" }), "Nâng cấp");
  assert.equal(getCheckoutLabel({ status: "PUBLISHED", packageTier: "COUTURE" }), null);
  assert.equal(getCheckoutLabel({ status: "ARCHIVED", packageTier: "FREE" }), null);
});

test("the transfer message carries the order code once", () => {
  assert.equal(formatTransferNote("HW {ORDER_CODE}", "HW849201"), "HW849201");
  assert.equal(formatTransferNote("{ORDER_CODE}", "HW849201"), "HW849201");
  assert.equal(
    formatTransferNote("Thanh toan {ORDER_CODE} HappyWed", "HW849201"),
    "Thanh toan HW849201 HappyWed",
  );
});

test("a template that lost its placeholder still produces the order code", () => {
  assert.equal(formatTransferNote("Thanh toan thiep cuoi", "HW849201"), "HW849201");
});

test("order codes are HW and six digits", () => {
  for (let i = 0; i < 200; i += 1) assert.match(createOrderCode(), /^HW[1-9]\d{5}$/);
});

test("only open orders can be decided and only approved ones revoked", () => {
  const allowed = (action: OrderAction) =>
    ORDER_STATUSES.filter((status) => canApplyOrderAction(action, status));
  assert.deepEqual(allowed("APPROVED"), ["PENDING", "WAITING_VERIFY"]);
  assert.deepEqual(allowed("REJECTED"), ["PENDING", "WAITING_VERIFY"]);
  assert.deepEqual(allowed("REVOKE"), ["APPROVED"]);
  assert.equal(ORDER_TRANSITIONS.REVOKE.to, "REJECTED");
});

test("amounts are written the Vietnamese way", () => {
  assert.equal(formatVnd(499000), "499.000đ");
  assert.equal(formatVnd(1990000), "1.990.000đ");
  assert.equal(formatVnd(0), "0đ");
});

test("revenue days and months start at midnight in Vietnam", () => {
  // 00:30 on 1 January 2027 in Vietnam, still December in UTC
  const { dayStart, monthStart } = getVietnamPeriodStarts(new Date("2026-12-31T17:30:00Z"));
  assert.equal(dayStart.toISOString(), "2026-12-31T17:00:00.000Z");
  assert.equal(monthStart.toISOString(), "2026-12-31T17:00:00.000Z");

  const evening = getVietnamPeriodStarts(new Date("2026-12-31T16:59:00Z"));
  assert.equal(evening.dayStart.toISOString(), "2026-12-30T17:00:00.000Z");
  assert.equal(evening.monthStart.toISOString(), "2026-11-30T17:00:00.000Z");
});
