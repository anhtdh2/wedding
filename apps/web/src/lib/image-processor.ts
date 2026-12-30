import sharp from "sharp";

export interface ProcessedImageVariants {
  thumb: Buffer;   // 400px WebP
  mobile: Buffer;  // 1080px WebP
  desktop: Buffer; // 1920px WebP
  og?: Buffer;     // 1200x630 WebP (< 300KB for Zalo/Messenger OG)
}

export async function processWeddingImage(
  inputBuffer: Buffer,
  options?: { includeOg?: boolean },
): Promise<ProcessedImageVariants> {
  const base = sharp(inputBuffer).rotate();

  const [thumb, mobile, desktop] = await Promise.all([
    base
      .clone()
      .resize({ width: 400, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer(),
    base
      .clone()
      .resize({ width: 1080, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer(),
    base
      .clone()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer(),
  ]);

  let og: Buffer | undefined;
  if (options?.includeOg) {
    og = await base
      .clone()
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
  }

  return { thumb, mobile, desktop, og };
}
