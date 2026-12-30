import { cache } from "react";
import { createDefaultWeddingContent, WeddingContentSchema } from "@happywed/themes";
import { getDemoWedding } from "./demo-weddings";
import { DEFAULT_OG_DESCRIPTION, defaultOgTitle } from "./og";
import { getCachedPublicWedding, isWeddingExpired, lookupPublicGuest } from "./public-wedding";
import { BRAND_NAME } from "./brand";

/**
 * What `/{slug}` shows, demos included; null when there is no such invitation. Cached per request
 * because the page and its metadata both need it.
 */
export const loadInvitation = cache(async (slug: string, guestCode?: string) => {
  const demo = getDemoWedding(slug);
  if (demo) {
    return {
      isDemo: true,
      isDraft: false,
      isExpired: false,
      weddingId: null,
      slug,
      themeCode: demo.themeCode,
      ogTitle: defaultOgTitle(demo.groomName, demo.brideName),
      ogDescription: DEFAULT_OG_DESCRIPTION,
      ogImage: `/themes/${demo.themeCode}.webp`,
      content: demo.content,
      guest: guestCode ? { name: guestCode.replace(/-/g, " "), code: guestCode } : undefined,
      wishes: demo.wishes,
    };
  }

  // Redis-cached lookup (ready for high concurrency on wedding day)
  const wedding = await getCachedPublicWedding(slug);
  if (!wedding) {
    return null;
  }

  if (isWeddingExpired(wedding)) {
    return {
      isDemo: false,
      isDraft: false,
      isExpired: true,
      weddingId: wedding.id,
      slug: wedding.slug,
      themeCode: wedding.theme.code,
      ogTitle: wedding.ogTitle || defaultOgTitle(wedding.groomName, wedding.brideName),
      ogDescription: `Thiệp này đã hết hạn lưu trên ${BRAND_NAME}.`,
      ogImage: wedding.ogImage,
      content: null,
      guest: undefined,
      wishes: [],
    };
  }

  const guest = guestCode ? (await lookupPublicGuest(wedding.id, guestCode)) ?? undefined : undefined;

  const parsedContent = WeddingContentSchema.safeParse(wedding.contentJson);
  const content = parsedContent.success
    ? parsedContent.data
    : createDefaultWeddingContent({
        groomName: wedding.groomName,
        brideName: wedding.brideName,
      });

  return {
    isDemo: false,
    isDraft: wedding.status === "DRAFT",
    isExpired: false,
    weddingId: wedding.id,
    slug: wedding.slug,
    themeCode: wedding.theme.code,
    ogTitle: wedding.ogTitle || defaultOgTitle(wedding.groomName, wedding.brideName),
    ogDescription: wedding.ogDescription || DEFAULT_OG_DESCRIPTION,
    ogImage: wedding.ogImage,
    content,
    guest: guest ? { name: guest.name, code: guest.code } : undefined,
    wishes: wedding.wishes,
  };
});
