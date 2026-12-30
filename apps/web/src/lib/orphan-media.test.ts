import assert from "node:assert/strict";
import test from "node:test";
import {
  CLEANABLE_MEDIA_TYPES,
  getMediaFileId,
  getMediaFileUrls,
  selectOrphans,
  UNLINKED_MEDIA_WHERE,
} from "./orphan-media";

const FILE_ID = "0f8fad5b-d9cb-469f-a165-70867728950e";

function asset(type: string, weddingId: string | null = null) {
  return {
    type,
    weddingId,
    originalUrl: `/uploads/images/${type.toLowerCase()}/cmy9user/${FILE_ID}-desktop.webp`,
  };
}

test("payment QR codes and receipts are never selected, even with no invitation", () => {
  const assets = ["ADMIN_QR", "QR_PROOF", "SOMETHING_NEW"].map((type) => asset(type));
  assert.deepEqual(selectOrphans(assets, new Set()), []);
});

test("the database query leaves payment files out as well", () => {
  const queried: readonly string[] = UNLINKED_MEDIA_WHERE.type.in;
  assert.equal(queried.includes("ADMIN_QR"), false);
  assert.equal(queried.includes("QR_PROOF"), false);
  assert.equal(UNLINKED_MEDIA_WHERE.weddingId, null);
});

test("every kind of invitation file is selected once nothing uses it", () => {
  const assets = CLEANABLE_MEDIA_TYPES.map((type) => asset(type));
  assert.equal(selectOrphans(assets, new Set()).length, CLEANABLE_MEDIA_TYPES.length);
});

test("files of an invitation are kept", () => {
  assert.deepEqual(selectOrphans([asset("IMAGE", "wedding-1")], new Set()), []);
});

test("a photo that a copied invitation still shows is kept", () => {
  assert.deepEqual(selectOrphans([asset("IMAGE")], new Set([FILE_ID])), []);
});

test("a file whose name this app did not make is kept", () => {
  const unknown = { ...asset("IMAGE"), originalUrl: "https://example.com/photo.jpg" };
  assert.deepEqual(selectOrphans([unknown], new Set()), []);
});

test("all sizes of a photo share one id and are deleted together", () => {
  const prefix = `https://cdn.happywed.vn/images/image/cmy9user/${FILE_ID}`;
  const urls = getMediaFileUrls({
    originalUrl: `${prefix}-desktop.webp`,
    webpUrl: `${prefix}-mobile.webp`,
    thumbUrl: `${prefix}-thumb.webp`,
  });
  assert.deepEqual(urls, [
    `${prefix}-desktop.webp`,
    `${prefix}-mobile.webp`,
    `${prefix}-thumb.webp`,
    `${prefix}-og.jpg`,
  ]);
  for (const url of urls) assert.equal(getMediaFileId(url), FILE_ID);
});

test("music has a single file", () => {
  const originalUrl = `/uploads/audio/cmy9user/${FILE_ID}.mp3`;
  assert.deepEqual(getMediaFileUrls({ originalUrl, webpUrl: null, thumbUrl: null }), [originalUrl]);
});
