import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { buildEventUid, buildIcsFile } from "@happywed/themes";
import { BRAND_NAME, SITE_HOST } from "./brand";
import { buildOrderStatusEmail } from "./notifications";
import { PACKAGE_FEATURES } from "./package-tiers";

const FOLDERS = ["src", "../../packages/themes/src"];

/** Technical names that stay: packages, storage kept from before, and the id of a calendar event. */
const KEPT = [/@happywed\/[\w-]+/g, /"happywed:couple"/g, /`happywed:invite-template:/g, /UID_DOMAIN = "happywed\.vn"/g];

test("the old name is gone from everything people read", () => {
  for (const folder of FOLDERS) {
    const files = (readdirSync(folder, { recursive: true }) as string[]).filter(
      (file) => /\.(tsx?|css|svg)$/.test(file) && !file.endsWith(".test.ts"),
    );
    assert.ok(files.length > 20, folder);
    for (const file of files) {
      const source = KEPT.reduce(
        (text, kept) => text.replace(kept, ""),
        readFileSync(path.join(folder, file), "utf8"),
      );
      const line = source.split("\n").find((text) => /happy\s?wed/i.test(text) && !/^\s*(\/\/|\/?\*)/.test(text));
      assert.equal(line, undefined, file);
    }
  }
});

test("emails, packages and calendars carry the new name", () => {
  assert.equal(BRAND_NAME, "Thiệp Hồng");
  assert.ok(SITE_HOST && !SITE_HOST.includes("/"));
  const email = buildOrderStatusEmail(
    {
      action: "REJECTED",
      orderCode: "HW849201",
      packageTier: "COUTURE",
      amount: 990_000,
      coupleName: "Đức Huy & Ánh Nguyệt",
      email: "couple@example.com",
      slug: "duc-huy-anh-nguyet",
      adminNote: null,
    },
    "https://thiephong.vn",
  );
  for (const text of [email.text, email.html]) {
    assert.ok(text.includes(BRAND_NAME) && !text.includes("BRAND_NAME"));
    assert.ok(text.includes("HW849201"), "order codes keep their prefix");
  }
  assert.ok(PACKAGE_FEATURES.SIGNATURE.some((feature) => feature.includes(BRAND_NAME)));
  const entry = { title: "Tiệc", start: new Date(), end: new Date(), location: "", description: "" };
  const ics = buildIcsFile(entry, buildEventUid("minh-anh", 0));
  assert.ok(ics.includes("PRODID:-//Thiep Hong//") && ics.includes("UID:minh-anh-0@happywed.vn"));
});
