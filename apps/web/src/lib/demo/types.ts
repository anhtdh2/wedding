import type { DressCode, WeddingContent } from "@happywed/themes";
import type { PhotoName } from "./photos";

interface Ceremony {
  /** `YYYY-MM-DDTHH:mm` in Vietnam. */
  at: string;
  venueName: string;
  address: string;
}

/** What a sample couple filled in. */
export interface DemoWedding {
  groomName: string;
  brideName: string;
  brideCeremony: Ceremony;
  groomCeremony: Ceremony;
  tagline?: string;
  astrologyBadge?: string;
  cover: PhotoName;
  story: Array<{ dateLabel: string; title: string; story: string; photo?: PhotoName }>;
  gallery: Array<[photo: PhotoName, caption?: string]>;
  families?: WeddingContent["families"];
  dressCode: DressCode;
  musicUrl: string;
}
