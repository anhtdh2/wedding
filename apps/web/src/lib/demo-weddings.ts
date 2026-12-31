import { createDefaultWeddingContent, type PublicWishItem, type WeddingContent } from "@happywed/themes";
import { getDemoSlug, isThemeCode, THEME_REGISTRY, type ThemeCode } from "@happywed/themes/registry";
import { CLASSIC_WEDDINGS } from "./demo/classic";
import { composeWedding } from "./demo/compose";
import { PHOTOS, type PhotoName } from "./demo/photos";
import type { DemoWedding } from "./demo/types";
import { getThemeSongUrl } from "./theme-songs";
import { fromVietnamDateTimeInput } from "./wedding-date";
import { describeEventDate } from "./wedding-events";

export const DEMO_WISHES: PublicWishItem[] = [
  {
    id: "demo-wish-1",
    guestName: "Anh Tuấn và gia đình",
    message: "Chúc hai em trăm năm hạnh phúc. Hôm đó cả nhà anh có mặt đủ!",
    createdAt: "2026-12-30T00:00:00.000Z",
  },
  {
    id: "demo-wish-2",
    guestName: "Cô Hạnh",
    message: "Mừng hai cháu nên duyên. Cô chúc hai cháu luôn thương và nhường nhịn nhau.",
    createdAt: "2026-12-29T00:00:00.000Z",
  },
];

function photoUrl(name: PhotoName): string {
  return `/demo/${name}.webp`;
}

function getWedding(code: ThemeCode): DemoWedding {
  return CLASSIC_WEDDINGS[code] ?? composeWedding(code);
}

/** The sample invitation of a theme, as if a couple had filled everything in. */
export function createDemoContent(themeCode: ThemeCode): WeddingContent {
  const demo = getWedding(themeCode);
  const { groomName, brideName } = demo;
  const base = createDefaultWeddingContent({
    groomName,
    brideName,
    astrologyBadge: demo.astrologyBadge,
    ...THEME_REGISTRY[themeCode].defaultConfig,
  });
  const weddingDate = fromVietnamDateTimeInput(demo.groomCeremony.at)!;
  const accounts = [
    { side: "GROOM", label: "Mừng cưới Nhà Trai", accountName: "CHU RE MAU" },
    { side: "BRIDE", label: "Mừng cưới Nhà Gái", accountName: "CO DAU MAU" },
  ] as const;

  return {
    ...base,
    musicUrl: getThemeSongUrl(themeCode),
    heroData: {
      ...base.heroData,
      tagline: demo.tagline ?? base.heroData.tagline,
      weddingDateIso: weddingDate.iso,
      weddingDateLabel: weddingDate.label,
      coverImageUrl: photoUrl(demo.cover),
    },
    events: [
      { side: "BRIDE" as const, title: "Lễ Vu Quy", ...demo.brideCeremony },
      { side: "GROOM" as const, title: "Lễ Thành Hôn", ...demo.groomCeremony },
    ].map(({ at, ...event }) => ({
      ...event,
      ...describeEventDate(at)!,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`,
    })),
    loveStory: demo.story.map(({ photo, ...chapter }, index) => ({
      ...chapter,
      id: `demo-story-${index + 1}`,
      imageUrl: photo && photoUrl(photo),
    })),
    gallery: demo.gallery.map(([photo, caption], index) => ({
      id: `demo-photo-${index + 1}`,
      url: photoUrl(photo),
      caption,
      ...PHOTOS[photo],
    })),
    families: demo.families,
    dressCode: demo.dressCode,
    vietQrData: accounts.map((account) => ({
      ...account,
      bankName: "Ngân hàng mẫu",
      accountNumber: "0000000000",
    })),
  };
}

const THEME_CODES_BY_SLUG = new Map(
  Object.keys(THEME_REGISTRY)
    .filter(isThemeCode)
    .map((code) => [getDemoSlug(code), code]),
);

export function getDemoWedding(slug: string) {
  const themeCode = THEME_CODES_BY_SLUG.get(slug);
  if (!themeCode) return null;
  const { groomName, brideName } = getWedding(themeCode);
  return {
    themeCode,
    groomName,
    brideName,
    content: createDemoContent(themeCode),
    wishes: DEMO_WISHES,
  };
}
