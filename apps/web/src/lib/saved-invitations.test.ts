import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DRESS_CODE_COLORS, WeddingContentSchema } from "@happywed/themes";

/** Written by the schema of v0.5.0, before the dress code, families and ambient effects existed. */
function loadOldContent(): Record<string, unknown> {
  return JSON.parse(
    readFileSync("src/lib/fixtures/wedding-content-v0.5.0.json", "utf8"),
  ) as Record<string, unknown>;
}

test("an invitation saved before this version opens with nothing changed", () => {
  const old = loadOldContent();
  const parsed = WeddingContentSchema.parse(old);
  for (const [key, value] of Object.entries(old)) {
    assert.deepEqual(parsed[key as keyof typeof parsed], value, key);
  }
  assert.equal(parsed.ambientEffect, "NONE");
  assert.equal(parsed.dressCode, undefined);
  assert.equal(parsed.families, undefined);
});

test("the openings of older invitations are still accepted", () => {
  for (const openingStyle of ["ENVELOPE", "WAX_SEAL", "STAR_MAP", "NONE", "CURTAIN", "MIRROR"]) {
    const parsed = WeddingContentSchema.parse({ ...loadOldContent(), openingStyle });
    assert.equal(parsed.openingStyle, openingStyle);
  }
});

test("a dress code needs 3 to 5 colors", () => {
  const withColors = (count: number) =>
    WeddingContentSchema.safeParse({
      ...loadOldContent(),
      dressCode: { title: "Trang phục", note: "", colors: Array(count).fill("#8B1E24") },
    }).success;
  assert.deepEqual([DRESS_CODE_COLORS.min, DRESS_CODE_COLORS.max], [3, 5]);
  assert.deepEqual([2, 3, 4, 5, 6].map(withColors), [false, true, true, true, false]);
});
