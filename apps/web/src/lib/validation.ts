import { z } from "zod";

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MIN_BIRTH_YEAR = 1900;

export function isValidBirthDate(value: string): boolean {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  // Date.UTC rolls impossible dates over (e.g. 31/02 -> 03/03), so compare the parts back
  const isRealDate =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

  return isRealDate && year >= MIN_BIRTH_YEAR && date.getTime() <= Date.now();
}

export function birthDateSchema(message: string) {
  return z.string().refine(isValidBirthDate, message);
}

const DEFAULT_CALLBACK_URL = "/dashboard";
const INTERNAL_ORIGIN = "http://internal.invalid";

/** Where to go after signing in: only paths of this site, never back to the sign-in pages. */
export function sanitizeCallbackUrl(raw: string | null): string {
  if (!raw?.startsWith("/")) return DEFAULT_CALLBACK_URL;

  // Resolve it the way a browser does: `/\evil.com`, `/<tab>/evil.com` and `/x/..//evil.com` all
  // look internal as text but lead to another site
  let url: URL;
  try {
    url = new URL(raw, INTERNAL_ORIGIN);
  } catch {
    return DEFAULT_CALLBACK_URL;
  }
  if (url.origin !== INTERNAL_ORIGIN || url.pathname.startsWith("//")) return DEFAULT_CALLBACK_URL;
  if (/^\/(login|register)(\/|$)/.test(url.pathname)) return DEFAULT_CALLBACK_URL;

  return `${url.pathname}${url.search}${url.hash}`;
}
