import { randomUUID } from "node:crypto";
import { prisma } from "@happywed/database";
import { z } from "zod";
import { apiError, apiOk, handleApiError } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { countAlbumImages, getGalleryUrls } from "@/lib/gallery-quota";
import { processWeddingImage, UnsupportedImageError } from "@/lib/image-processor";
import { StorageNotConfiguredError, storeMedia, storePrivateMedia } from "@/lib/media-storage";
import { isMp3 } from "@/lib/mp3";
import { getImageQuota } from "@/lib/package-tiers";
import { checkRateLimit } from "@/lib/redis";

const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20MB wedding photos
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10MB background MP3
const MAX_UPLOADS_PER_10_MINUTES = 120;

// IMAGE is an album photo and the only type the package quota counts
const assetTypeSchema = z.enum([
  "IMAGE",
  "COVER",
  "STORY",
  "GIFT_QR",
  "QR_PROOF",
  "ADMIN_QR",
  "AUDIO",
]);

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (!session) return apiError("UNAUTHORIZED", "Vui lòng đăng nhập.", 401);
    const isAdmin = session.user.role === "ADMIN";

    const rateLimit = await checkRateLimit(
      `ratelimit:upload:${session.user.id}`,
      MAX_UPLOADS_PER_10_MINUTES,
    );
    if (!rateLimit.allowed) {
      return apiError("RATE_LIMITED", "Bạn tải lên quá nhanh. Vui lòng thử lại sau ít phút.", 429);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const assetType = assetTypeSchema.parse(String(formData.get("type") || "IMAGE").toUpperCase());
    const weddingId = formData.get("weddingId") ? String(formData.get("weddingId")) : null;
    const includeOg = formData.get("includeOg") === "true";

    if (!(file instanceof File)) {
      return apiError("VALIDATION_ERROR", "Không tìm thấy tệp tải lên.", 400);
    }
    if (assetType === "ADMIN_QR" && !isAdmin) {
      return apiError("FORBIDDEN", "Bạn không có quyền tải lên loại tệp này.", 403);
    }

    if (weddingId) {
      const wedding = await prisma.wedding.findUnique({
        where: { id: weddingId },
        select: { userId: true, packageTier: true, contentJson: true },
      });
      // Same answer for "missing" and "not yours", so ids of other couples cannot be probed
      if (!wedding || (wedding.userId !== session.user.id && !isAdmin)) {
        return apiError("FORBIDDEN", "Bạn không có quyền tải tệp cho thiệp này.", 403);
      }

      if (assetType === "IMAGE") {
        const uploaded = await prisma.mediaAsset.findMany({
          where: { weddingId, type: "IMAGE" },
          select: { originalUrl: true },
        });
        const used = countAlbumImages(
          getGalleryUrls(wedding.contentJson),
          uploaded.map((asset) => asset.originalUrl),
        );
        const quota = getImageQuota(wedding.packageTier);
        if (used >= quota) {
          return apiError(
            "QUOTA_EXCEEDED",
            `Gói ${wedding.packageTier} chứa tối đa ${quota} ảnh album. Hãy xóa bớt ảnh hoặc nâng cấp gói.`,
            403,
          );
        }
      }
    }

    const isAudio = assetType === "AUDIO";
    if (file.size > (isAudio ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES)) {
      return apiError(
        "VALIDATION_ERROR",
        isAudio ? "Tệp nhạc nền tối đa 10MB." : "Ảnh tải lên tối đa 20MB.",
        400,
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const assetId = randomUUID();

    if (isAudio) {
      if (!isMp3(buffer)) {
        return apiError("VALIDATION_ERROR", "Chỉ hỗ trợ tệp nhạc MP3.", 400);
      }
      const originalUrl = await storeMedia({
        key: `audio/${session.user.id}/${assetId}.mp3`,
        body: buffer,
        contentType: "audio/mpeg",
      });
      const record = await prisma.mediaAsset.create({
        data: {
          userId: session.user.id,
          weddingId,
          type: assetType,
          originalUrl,
          sizeBytes: buffer.byteLength,
        },
      });
      return apiOk(record, 201);
    }

    const variants = await processWeddingImage(buffer, { includeOg });

    if (assetType === "QR_PROOF") {
      // A bank receipt: never public, only served by GET /api/v1/orders/[id]/proof
      const key = await storePrivateMedia({
        key: `private/qr-proof/${session.user.id}/${assetId}.webp`,
        body: variants.desktop,
        contentType: "image/webp",
      });
      const receipt = await prisma.mediaAsset.create({
        data: {
          userId: session.user.id,
          weddingId,
          type: assetType,
          originalUrl: key,
          sizeBytes: variants.desktop.byteLength,
        },
      });
      return apiOk(receipt, 201);
    }

    const prefix = `images/${assetType.toLowerCase()}/${session.user.id}/${assetId}`;
    const storeWebp = (name: string, body: Buffer) =>
      storeMedia({ key: `${prefix}-${name}.webp`, body, contentType: "image/webp" });

    const [thumbUrl, mobileUrl, desktopUrl, ogUrl] = await Promise.all([
      storeWebp("thumb", variants.thumb),
      storeWebp("mobile", variants.mobile),
      storeWebp("desktop", variants.desktop),
      variants.og
        ? storeMedia({ key: `${prefix}-og.jpg`, body: variants.og, contentType: "image/jpeg" })
        : null,
    ]);

    const record = await prisma.mediaAsset.create({
      data: {
        userId: session.user.id,
        weddingId,
        type: assetType,
        originalUrl: desktopUrl,
        webpUrl: mobileUrl,
        thumbUrl,
        sizeBytes: Object.values(variants).reduce(
          (total: number, variant?: Buffer) => total + (variant?.byteLength ?? 0),
          0,
        ),
      },
    });

    return apiOk({ ...record, desktopUrl, mobileUrl, thumbUrl, ogUrl }, 201);
  } catch (error) {
    if (error instanceof UnsupportedImageError) {
      return apiError("VALIDATION_ERROR", error.message, 400);
    }
    if (error instanceof StorageNotConfiguredError) {
      console.error("[ThiepHong Media]", error.message);
      return apiError("STORAGE_NOT_CONFIGURED", error.message, 503);
    }
    return handleApiError(error);
  }
}
