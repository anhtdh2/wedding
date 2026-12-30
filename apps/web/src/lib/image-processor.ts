import sharp from "sharp";

export interface ProcessedImageVariants {
  thumb: Buffer; // up to 400px wide, WebP
  mobile: Buffer; // up to 1080px wide, WebP
  desktop: Buffer; // up to 1920px wide, WebP
  og?: Buffer; // exactly 1200x630, JPEG, < 300KB (Zalo/Messenger ignore larger share images)
}

export class UnsupportedImageError extends Error {}

export const MAX_OG_BYTES = 300 * 1024;
const OG_QUALITIES = [80, 70, 60, 50, 40, 30, 20, 10];

/** Trusts the file's content, not the name or MIME type sent by the browser. */
async function assertSupportedImage(input: Buffer): Promise<void> {
  const metadata = await sharp(input)
    .metadata()
    .catch(() => null);
  const isAvif = metadata?.format === "heif" && metadata.compression === "av1";
  if (!isAvif && !["jpeg", "png", "webp"].includes(metadata?.format ?? "")) {
    throw new UnsupportedImageError("Chỉ hỗ trợ ảnh JPEG, PNG, WebP hoặc AVIF.");
  }
}

async function renderOgImage(base: sharp.Sharp): Promise<Buffer> {
  const pixels = await base
    .clone()
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer();

  let output = pixels;
  for (const quality of OG_QUALITIES) {
    output = await sharp(pixels).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (output.byteLength < MAX_OG_BYTES) break;
  }
  return output;
}

export async function processWeddingImage(
  inputBuffer: Buffer,
  options?: { includeOg?: boolean },
): Promise<ProcessedImageVariants> {
  await assertSupportedImage(inputBuffer);
  const base = sharp(inputBuffer).rotate();

  const toWebp = (width: number, quality: number) =>
    base.clone().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();

  const [thumb, mobile, desktop, og] = await Promise.all([
    toWebp(400, 80),
    toWebp(1080, 82),
    toWebp(1920, 84),
    options?.includeOg ? renderOgImage(base) : undefined,
  ]);

  return { thumb, mobile, desktop, og };
}
