import type { Prisma } from "@happywed/database";

/** Files of invitations. Payment QR codes and receipts are kept for good, whatever links to them. */
export const CLEANABLE_MEDIA_TYPES = ["IMAGE", "COVER", "STORY", "GIFT_QR", "AUDIO"] as const;

export const UNLINKED_MEDIA_WHERE = {
  weddingId: null,
  type: { in: [...CLEANABLE_MEDIA_TYPES] },
} satisfies Prisma.MediaAssetWhereInput;

export interface MediaCandidate {
  weddingId: string | null;
  type: string;
  originalUrl: string;
}

const FILE_ID_RE = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/g;

/** The id every size of an uploaded file has in its name; null for a URL this app did not make. */
export function getMediaFileId(url: string): string | null {
  return url.match(FILE_ID_RE)?.at(-1) ?? null;
}

/**
 * Files safe to delete. A photo taken out of one album may still be shown by a copy of that
 * invitation, so files that any invitation mentions are left alone.
 */
export function selectOrphans<T extends MediaCandidate>(
  assets: T[],
  usedFileIds: ReadonlySet<string>,
): T[] {
  return assets.filter((asset) => {
    if (asset.weddingId !== null) return false;
    if (!CLEANABLE_MEDIA_TYPES.some((type) => type === asset.type)) return false;
    const fileId = getMediaFileId(asset.originalUrl);
    return fileId !== null && !usedFileIds.has(fileId);
  });
}

/** Every stored size of an asset. The share image is not recorded in the database. */
export function getMediaFileUrls(asset: {
  originalUrl: string;
  webpUrl: string | null;
  thumbUrl: string | null;
}): string[] {
  const urls = [asset.originalUrl, asset.webpUrl, asset.thumbUrl];
  if (asset.originalUrl.endsWith("-desktop.webp")) {
    urls.push(asset.originalUrl.replace(/-desktop\.webp$/, "-og.jpg"));
  }
  return urls.filter((url) => url !== null);
}
