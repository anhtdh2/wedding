import { WeddingContentSchema } from "@happywed/themes";

const gallerySchema = WeddingContentSchema.pick({ gallery: true });

/** Album photo URLs in a stored `contentJson`. */
export function getGalleryUrls(contentJson: unknown): string[] {
  const parsed = gallerySchema.safeParse(contentJson);
  return parsed.success ? parsed.data.gallery.map((image) => image.url) : [];
}

/**
 * Photos counted against the quota: those in the saved album plus those uploaded for it but not
 * saved yet. A photo in both lists counts once.
 */
export function countAlbumImages(savedUrls: string[], uploadedUrls: string[]): number {
  return new Set([...savedUrls, ...uploadedUrls]).size;
}
