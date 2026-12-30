import type { WeddingStatus } from "@happywed/database";

export interface ManagedWedding {
  id: string;
  slug: string;
  status: WeddingStatus;
  viewCount: number;
  coupleName: string;
}
