import type { WeddingContent } from "@happywed/themes";

type GalleryImage = WeddingContent["gallery"][number];

const PORTRAIT = { aspectRatio: "portrait" } as const;
const LANDSCAPE = { aspectRatio: "landscape" } as const;
const SQUARE = { aspectRatio: "square" } as const;

/** The photos of `public/demo`. The people in them are not a real couple. */
export const PHOTOS = {
  "editorial-studio": PORTRAIT,
  "studio-portrait": SQUARE,
  "studio-bouquet": PORTRAIT,
  "film-moment": LANDSCAPE,
  "quiet-luxury": PORTRAIT,
  "luxury-steps": PORTRAIT,
  "luxury-lights": LANDSCAPE,
  "newsprint-bw": LANDSCAPE,
  "bw-bouquet": PORTRAIT,
  "ao-dai-heritage": PORTRAIT,
  "heritage-portrait": SQUARE,
  "heritage-lotus": PORTRAIT,
  "golden-solstice": PORTRAIT,
  "pine-veil": SQUARE,
  "pine-forest": LANDSCAPE,
  "hanoi-bw": LANDSCAPE,
  "hanoi-bw-detail": PORTRAIT,
  "phuquoc-beach": LANDSCAPE,
  "phuquoc-portrait": PORTRAIT,
  "ivory-orchid": PORTRAIT,
  "ivory-orchid-close": PORTRAIT,
  "ivory-orchid-garden": LANDSCAPE,
  "navy-harbor": PORTRAIT,
  "navy-harbor-wide": LANDSCAPE,
  "burgundy-candle": PORTRAIT,
  "burgundy-candle-close": SQUARE,
  "ocean-cliff": PORTRAIT,
  "ocean-cliff-smile": PORTRAIT,
  "ocean-cliff-wide": LANDSCAPE,
  "garnet-velvet": PORTRAIT,
  "garnet-camellia": SQUARE,
} satisfies Record<string, Pick<GalleryImage, "aspectRatio">>;

export type PhotoName = keyof typeof PHOTOS;

/**
 * Eleven photo shoots, each of one couple in one place. The first photos of a set make good covers. The
 * harbor borrows a bouquet, which shows no face.
 */
export const PHOTO_SETS = {
  studio: ["editorial-studio", "studio-portrait", "film-moment", "studio-bouquet"],
  stairs: ["quiet-luxury", "luxury-steps", "newsprint-bw", "luxury-lights", "bw-bouquet"],
  hanoi: ["hanoi-bw-detail", "hanoi-bw"],
  heritage: ["ao-dai-heritage", "heritage-portrait", "heritage-lotus"],
  pine: ["pine-veil", "golden-solstice", "pine-forest"],
  beach: ["phuquoc-portrait", "phuquoc-beach"],
  orchid: ["ivory-orchid-close", "ivory-orchid", "ivory-orchid-garden"],
  harbor: ["navy-harbor-wide", "navy-harbor", "studio-bouquet"],
  candle: ["burgundy-candle", "burgundy-candle-close"],
  cliff: ["ocean-cliff-smile", "ocean-cliff", "ocean-cliff-wide"],
  garnet: ["garnet-camellia", "garnet-velvet"],
} as const satisfies Record<string, readonly PhotoName[]>;

export type PhotoSet = keyof typeof PHOTO_SETS;

/** How many photos at the head of each set show both faces well enough for a cover. */
export const COVER_COUNT: Record<PhotoSet, number> = {
  studio: 3,
  stairs: 2,
  hanoi: 2,
  heritage: 2,
  pine: 2,
  beach: 2,
  orchid: 2,
  harbor: 2,
  candle: 2,
  cliff: 2,
  garnet: 2,
};

const SETS = Object.entries(PHOTO_SETS) as Array<[PhotoSet, readonly PhotoName[]]>;

export function getPhotoSet(photo: PhotoName): PhotoSet {
  return SETS.find(([, photos]) => photos.includes(photo))![0];
}
