import assert from "node:assert/strict";
import { test } from "node:test";
import { isUsableSlug, suggestWeddingSlug } from "./slug";
import { isValidBirthDate, sanitizeCallbackUrl } from "./validation";

test("sanitizeCallbackUrl keeps paths of this site", () => {
  for (const path of ["/dashboard", "/builder/abc?tab=1", "/dashboard/new#step", "/", "/logins"]) {
    assert.equal(sanitizeCallbackUrl(path), path);
  }
});

test("sanitizeCallbackUrl sends everything else to the dashboard", () => {
  const rejected = [
    null,
    "",
    "dashboard",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/x/..//evil.com",
    "/.//evil.com",
    "javascript:alert(1)",
    "/login",
    "/login?callbackUrl=/login",
    "/register",
    "/x/../login",
  ];
  for (const value of rejected) {
    assert.equal(sanitizeCallbackUrl(value), "/dashboard", `should reject ${String(value)}`);
  }
});

test("isValidBirthDate accepts real past dates only", () => {
  assert.ok(isValidBirthDate("1996-08-10"));
  assert.ok(isValidBirthDate("2024-02-29"));

  const nextYear = new Date().getUTCFullYear() + 1;
  for (const value of ["2025-02-29", "1996-02-31", "1996-13-01", `${nextYear}-01-01`]) {
    assert.equal(isValidBirthDate(value), false, `should reject ${value}`);
  }
  for (const value of ["1899-12-31", "10/08/1996", ""]) {
    assert.equal(isValidBirthDate(value), false, `should reject ${value}`);
  }
});

test("isUsableSlug rejects reserved, demo and too short links", () => {
  assert.ok(isUsableSlug("tuan-kiet-minh-anh"));
  assert.ok(isUsableSlug("admin-va-an"));
  for (const slug of ["admin", "login", "dashboard", "api", "demo-zodiac-fire", "ab", ""]) {
    assert.equal(isUsableSlug(slug), false, `should reject ${slug}`);
  }
});

test("suggestWeddingSlug strips Vietnamese accents", () => {
  assert.equal(suggestWeddingSlug("Đức Huy", "Thảo Vy"), "duc-huy-thao-vy");
});
