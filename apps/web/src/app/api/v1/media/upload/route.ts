import { randomUUID } from "node:crypto";
import { prisma } from "@happywed/database";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { processWeddingImage } from "@/lib/image-processor";
import { uploadToR2 } from "@/lib/r2";

const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20MB wedding photos
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10MB background MP3

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);

    const formData = await request.formData();
    const file = formData.get("file");
    const assetType = String(formData.get("type") || "IMAGE").toUpperCase();
    const weddingId = formData.get("weddingId") ? String(formData.get("weddingId")) : null;
    const includeOg = formData.get("includeOg") === "true";

    if (!(file instanceof File)) {
      return apiError("VALIDATION_ERROR", "Không tìm thấy tệp tải lên.", 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const assetId = randomUUID();

    if (assetType === "AUDIO") {
      if (buffer.byteLength > MAX_AUDIO_BYTES) {
        return apiError("VALIDATION_ERROR", "Tệp nhạc nền tối đa 10MB.", 400);
      }
      const key = `audio/${session.user.id}/${assetId}.mp3`;
      const originalUrl = await uploadToR2({
        key,
        body: buffer,
        contentType: file.type || "audio/mpeg",
      });

      const record = await prisma.mediaAsset.create({
        data: {
          userId: session.user.id,
          weddingId,
          type: "AUDIO",
          originalUrl,
          sizeBytes: buffer.byteLength,
        },
      });
      return apiOk(record, 201);
    }

    if (buffer.byteLength > MAX_IMAGE_BYTES) {
      return apiError("VALIDATION_ERROR", "Ảnh tải lên tối đa 20MB.", 400);
    }

    // Process image via Sharp into WebP (thumb 400px, mobile 1080px, desktop 1920px, optional OG 1200x630)
    const variants = await processWeddingImage(buffer, { includeOg });
    const prefix = `images/${assetType.toLowerCase()}/${session.user.id}/${assetId}`;

    const [thumbUrl, mobileUrl, desktopUrl, ogUrl] = await Promise.all([
      uploadToR2({ key: `${prefix}-thumb.webp`, body: variants.thumb, contentType: "image/webp" }),
      uploadToR2({
        key: `${prefix}-mobile.webp`,
        body: variants.mobile,
        contentType: "image/webp",
      }),
      uploadToR2({
        key: `${prefix}-desktop.webp`,
        body: variants.desktop,
        contentType: "image/webp",
      }),
      variants.og
        ? uploadToR2({ key: `${prefix}-og.jpg`, body: variants.og, contentType: "image/jpeg" })
        : Promise.resolve(null),
    ]);

    const record = await prisma.mediaAsset.create({
      data: {
        userId: session.user.id,
        weddingId,
        type: assetType,
        originalUrl: desktopUrl,
        webpUrl: mobileUrl,
        thumbUrl,
        sizeBytes: variants.desktop.byteLength,
      },
    });

    return apiOk(
      {
        ...record,
        desktopUrl,
        mobileUrl,
        thumbUrl,
        ogUrl,
      },
      201,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
