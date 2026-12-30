import { randomInt } from "node:crypto";
import { slugifyVietnamese } from "./sanitize";

const NAME_LENGTH = 20;
const SUFFIX_LENGTH = 6;

/** `Cô Hạnh` -> `co-hanh-x3k9qa`. The random end keeps other guests' links from being guessed. */
export function createGuestCode(name: string): string {
  const prefix = slugifyVietnamese(name).slice(0, NAME_LENGTH).replace(/-+$/, "") || "khach";
  const suffix = Array.from({ length: SUFFIX_LENGTH }, () => randomInt(36).toString(36)).join("");
  return `${prefix}-${suffix}`;
}
