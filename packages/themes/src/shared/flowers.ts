/**
 * The painted flowers of /art. `corner` pictures are drawn for the bottom left corner of a page, `branch`
 * ones reach in from the top right, `floor` ones rise from the bottom edge.
 */
const FLOWERS = {
  "peony-blush": "corner",
  "peony-crimson": "corner",
  "peony-ivory": "corner",
  "hydrangea-blue": "corner",
  "hydrangea-pink": "corner",
  daisy: "corner",
  pampas: "corner",
  lavender: "corner",
  eucalyptus: "corner",
  orchid: "branch",
  "branch-peach": "branch",
  "branch-apricot": "branch",
  "branch-white": "branch",
  "lotus-pond": "floor",
  "gold-peony": "corner",
  "gold-branch": "branch",
  "gold-lotus": "floor",
} as const satisfies Record<string, "corner" | "branch" | "floor">;

export type FlowerName = keyof typeof FLOWERS;

export function getFlowerHabit(name: FlowerName) {
  return FLOWERS[name];
}
