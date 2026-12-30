import { THEME_REGISTRY, type ThemeCode } from "@happywed/themes/registry";
import { CAST } from "./cast";
import { COVER_COUNT, PHOTO_SETS, type PhotoName } from "./photos";
import { getDressCode, MUSIC, PARENTS, SETTINGS, TAGLINES, type Voice } from "./pools";
import type { DemoWedding } from "./types";

const FIRST_SATURDAY = Date.UTC(2027, 2, 6);
const DAY_MS = 24 * 60 * 60 * 1000;
/** Weddings are spread over this many weekends of 2027. */
const WEEKENDS = 38;

const CAST_CODES = Object.keys(CAST);

function pick<T>(items: readonly T[], index: number): T {
  return items[index % items.length]!;
}

function dayAfterFirst(days: number): string {
  return new Date(FIRST_SATURDAY + days * DAY_MS).toISOString().slice(0, 10);
}

/** Formal themes that do not name a voice of their own still speak like the two families. */
function getVoice(code: ThemeCode): Voice {
  const { variant, category } = THEME_REGISTRY[code];
  return variant.tone ?? (category === "NGU_HANH" ? "formal" : "warm");
}

/** A sample wedding put together from the theme's couple, photo shoot and voice. Always the same one. */
export function composeWedding(code: ThemeCode): DemoWedding {
  const [setName, groomName, brideName, ownCover] = CAST[code]!;
  const index = CAST_CODES.indexOf(code);
  // Counting the couples who share a photo shoot keeps their covers, places and stories apart
  const turn = CAST_CODES.slice(0, index).filter((other) => CAST[other]![0] === setName).length;
  const { places, beginnings, promises, captions } = SETTINGS[setName];
  const { colorTag } = THEME_REGISTRY[code];
  const voice = getVoice(code);

  const photos: readonly PhotoName[] = PHOTO_SETS[setName];
  const cover = ownCover ?? photos[turn % COVER_COUNT[setName]]!;
  const others = photos.filter((photo) => photo !== cover);

  const [brideVenue, brideAddress, groomVenue, groomAddress] = pick(places, turn);
  const saturday = ((index * 11) % WEEKENDS) * 7;
  const chapters = [
    pick(beginnings, turn),
    // Shifts by one each round, so two couples never share both chapters
    pick(promises, turn + Math.floor(turn / promises.length)),
  ];
  const [groomParents, brideParents] = pick(PARENTS, index);

  return {
    groomName,
    brideName,
    brideCeremony: { at: `${dayAfterFirst(saturday)}T08:00`, venueName: brideVenue, address: brideAddress },
    groomCeremony: {
      at: `${dayAfterFirst(saturday + 1)}T${voice === "gala" ? "18:00" : "10:30"}`,
      venueName: groomVenue,
      address: groomAddress,
    },
    tagline: pick(TAGLINES[voice], index),
    cover,
    story: chapters.map(([dateLabel, title, story], chapter) => ({
      dateLabel,
      title,
      story,
      photo: others[chapter],
    })),
    gallery: [cover, ...others].map((photo, position) => [photo, captions[(position + turn) % captions.length]]),
    families: voice === "formal" ? { groomParents, brideParents } : undefined,
    dressCode: getDressCode(voice, colorTag),
    musicUrl: MUSIC[voice],
  };
}
