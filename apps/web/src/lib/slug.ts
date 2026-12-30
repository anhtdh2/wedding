import { slugifyVietnamese } from "./sanitize";

export const MIN_SLUG_LENGTH = 3;

// `/{slug}` shares the URL root with the app's own pages, so these can never be invitation links
const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "astrology",
  "builder",
  "dashboard",
  "login",
  "pricing",
  "privacy",
  "register",
  "terms",
  "themes",
]);

export function isUsableSlug(slug: string): boolean {
  return slug.length >= MIN_SLUG_LENGTH && !RESERVED_SLUGS.has(slug) && !slug.startsWith("demo-");
}

export function suggestWeddingSlug(groomName: string, brideName: string): string {
  return slugifyVietnamese(`${groomName} ${brideName}`);
}
