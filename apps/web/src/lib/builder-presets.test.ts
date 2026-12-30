import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { NGU_HANH_PALETTES } from "./design-presets";
import { countAlbumImages, getGalleryUrls } from "./gallery-quota";
import { isMp3 } from "./mp3";
import { MUSIC_LIBRARY } from "./music-library";
import { defaultOgTitle, isStoredImageUrl } from "./og";
import { getImageQuota } from "./package-tiers";
import { buildVietQrUrl, isGeneratedQrUrl } from "./viet-qr";

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
}

test("every Ngũ Hành palette keeps text readable (WCAG AA)", () => {
  assert.deepEqual(
    NGU_HANH_PALETTES.map((preset) => preset.id),
    ["KIM", "MOC", "THUY", "HOA", "THO"],
  );
  for (const { id, palette } of NGU_HANH_PALETTES) {
    for (const key of ["text", "muted", "accent"] as const) {
      for (const background of [palette.bg, palette.surface]) {
        const ratio = contrast(palette[key], background);
        assert.ok(ratio >= 4.5, `${id}: ${key} on ${background} is ${ratio.toFixed(2)}`);
      }
    }
    const button = contrast("#FFFFFF", palette.primary);
    assert.ok(button >= 4.5, `${id}: white on primary is ${button.toFixed(2)}`);
  }
});

test("image quota follows the package and falls back to the smallest", () => {
  assert.deepEqual(["FREE", "SIGNATURE", "COUTURE", "?"].map(getImageQuota), [6, 25, 60, 6]);
});

test("a photo both uploaded and saved counts once", () => {
  assert.equal(countAlbumImages(["/a", "/b"], ["/b", "/c"]), 3);
  assert.deepEqual(getGalleryUrls({ gallery: [{ id: "1", url: "/a" }] }), ["/a"]);
  assert.deepEqual(getGalleryUrls(null), []);
});

test("VietQR links are built only from a known bank and a plausible account", () => {
  const account = { bankName: "Vietcombank", accountNumber: "0123456789", accountName: "LÊ A & B" };
  const url = buildVietQrUrl(account);
  assert.equal(
    url,
    "https://img.vietqr.io/image/VCB-0123456789-compact2.png?accountName=L%C3%8A%20A%20%26%20B",
  );
  assert.ok(isGeneratedQrUrl(url));
  assert.equal(buildVietQrUrl({ ...account, bankName: "Khác" }), undefined);
  assert.equal(buildVietQrUrl({ ...account, accountNumber: "12/../x" }), undefined);
});

test("share images must be http(s) or a path of this site", () => {
  for (const url of ["/uploads/a.jpg", "https://cdn.happywed.vn/a.jpg"]) {
    assert.ok(isStoredImageUrl(url));
  }
  for (const url of ["//evil.com/a.jpg", "/\\evil.com/a.jpg", "javascript:alert(1)", "a.jpg"]) {
    assert.equal(isStoredImageUrl(url), false, `should reject ${url}`);
  }
});

test("the default share title fits the limit accepted by the API", () => {
  assert.equal(defaultOgTitle(" Huy ", "Vy"), "Thiệp cưới Huy & Vy");
  assert.equal(defaultOgTitle("a".repeat(100), "b".repeat(100)).length, 120);
});

test("isMp3 looks at the content of the file", () => {
  assert.ok(isMp3(Buffer.from("ID3\u0004")));
  assert.ok(isMp3(Uint8Array.from([0xff, 0xfb, 0x90, 0x64])));
  assert.equal(isMp3(Buffer.from("RIFF....WAVE")), false);
  assert.equal(isMp3(new Uint8Array()), false);
});

test("every library track exists on disk", () => {
  assert.ok(MUSIC_LIBRARY.length >= 4);
  for (const track of MUSIC_LIBRARY) {
    assert.ok(existsSync(path.join("public", track.url)), `missing ${track.url}`);
  }
});
