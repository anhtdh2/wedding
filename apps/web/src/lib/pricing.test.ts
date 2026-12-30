import assert from "node:assert/strict";
import { test } from "node:test";
import { quotePackage, quotePackages, SECOND_INVITATION_PRICE_VND } from "./pricing";

const FIRST_INVITATION = { alreadyPaid: 0, hasOtherPublishedWedding: false };

test("a first invitation costs the listed price", () => {
  assert.equal(quotePackage("SIGNATURE", FIRST_INVITATION).amount, 299_000);
  assert.equal(quotePackage("COUTURE", FIRST_INVITATION).amount, 990_000);
});

test("an upgrade to Couture only costs the difference", () => {
  const quote = quotePackage("COUTURE", { ...FIRST_INVITATION, alreadyPaid: 299_000 });
  assert.deepEqual(quote, {
    price: 990_000,
    secondInvitationDiscount: 0,
    alreadyPaid: 299_000,
    amount: 691_000,
  });
});

test("what was already paid never makes the amount negative", () => {
  for (const tier of ["SIGNATURE", "COUTURE"] as const) {
    const quote = quotePackage(tier, { ...FIRST_INVITATION, alreadyPaid: 5_000_000 });
    assert.equal(quote.amount, 0);
    assert.equal(quote.alreadyPaid, quote.price);
  }
});

test("a second invitation gets Signature for half the price, Couture stays the same", () => {
  assert.equal(SECOND_INVITATION_PRICE_VND, 149_000);
  const quotes = quotePackages({ alreadyPaid: 0, hasOtherPublishedWedding: true });
  assert.equal(quotes.SIGNATURE.amount, 149_000);
  assert.equal(quotes.SIGNATURE.secondInvitationDiscount, 150_000);
  assert.equal(quotes.COUTURE.amount, 990_000);
  assert.equal(quotes.COUTURE.secondInvitationDiscount, 0);
});

test("upgrading a discounted invitation counts what was really paid", () => {
  const quote = quotePackage("COUTURE", { alreadyPaid: 149_000, hasOtherPublishedWedding: true });
  assert.equal(quote.amount, 841_000);
});
