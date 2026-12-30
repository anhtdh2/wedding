import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import sharp from "sharp";
import { MAX_OG_BYTES, processWeddingImage, UnsupportedImageError } from "./image-processor";

function solidPhoto(width: number, height: number) {
  return sharp({ create: { width, height, channels: 3, background: "#a68b6a" } });
}

/** Random pixels: the hardest content to compress, so the worst case for the size limit. */
function noisePhoto(width: number, height: number) {
  return sharp(randomBytes(width * height * 3), { raw: { width, height, channels: 3 } });
}

test("a large photo yields three WebP sizes and no share image by default", async () => {
  const input = await solidPhoto(3000, 4000).jpeg().toBuffer();
  const variants = await processWeddingImage(input);

  for (const [name, width] of [["thumb", 400], ["mobile", 1080], ["desktop", 1920]] as const) {
    const metadata = await sharp(variants[name]).metadata();
    assert.equal(metadata.format, "webp");
    assert.equal(metadata.width, width);
    assert.equal(metadata.height, Math.round((width * 4) / 3));
  }
  assert.equal(variants.og, undefined);
});

test("a small photo is never enlarged", async () => {
  const input = await solidPhoto(300, 400).png().toBuffer();
  const { thumb, mobile, desktop } = await processWeddingImage(input);
  for (const variant of [thumb, mobile, desktop]) {
    assert.equal((await sharp(variant).metadata()).width, 300);
  }
});

test("the share image is a 1200x630 JPEG under 300KB, even for the noisiest photo", async () => {
  const input = await noisePhoto(1600, 1200).jpeg({ quality: 95 }).toBuffer();
  const { og } = await processWeddingImage(input, { includeOg: true });
  assert.ok(og);

  const metadata = await sharp(og).metadata();
  assert.equal(metadata.format, "jpeg");
  assert.deepEqual([metadata.width, metadata.height], [1200, 630]);
  assert.ok(og.byteLength < MAX_OG_BYTES, `share image is ${og.byteLength} bytes`);
});

test("phone photos are turned upright using their EXIF orientation", async () => {
  const input = await solidPhoto(800, 600).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const { desktop } = await processWeddingImage(input);
  const metadata = await sharp(desktop).metadata();
  assert.deepEqual([metadata.width, metadata.height], [600, 800]);
});

test("AVIF is accepted; other formats and fake images are refused", async () => {
  const avif = await solidPhoto(200, 200).avif().toBuffer();
  assert.ok((await processWeddingImage(avif)).thumb.byteLength > 0);

  const gif = await solidPhoto(20, 20).gif().toBuffer();
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>');
  for (const input of [gif, svg, Buffer.from("not an image")]) {
    await assert.rejects(processWeddingImage(input), UnsupportedImageError);
  }
});
