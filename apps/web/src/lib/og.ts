export const MAX_OG_TITLE_LENGTH = 120;
export const MAX_OG_DESCRIPTION_LENGTH = 240;

export const DEFAULT_OG_DESCRIPTION =
  "Trân trọng kính mời bạn tới chung vui ngày trọng đại của chúng tôi.";

export function defaultOgTitle(groomName: string, brideName: string): string {
  return `Thiệp cưới ${groomName.trim()} & ${brideName.trim()}`.slice(0, MAX_OG_TITLE_LENGTH);
}

/** An uploaded image: a full http(s) URL, or a path of this site when stored locally. */
export function isStoredImageUrl(value: string): boolean {
  if (value.startsWith("/")) return !value.startsWith("//") && !value.includes("\\");
  return isHttpUrl(value);
}

export function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
