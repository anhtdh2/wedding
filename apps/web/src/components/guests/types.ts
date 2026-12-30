import type { WeddingStatus } from "@happywed/database";

export interface ManagedWedding {
  id: string;
  slug: string;
  status: WeddingStatus;
  viewCount: number;
  coupleName: string;
}

export interface Notice {
  text: string;
  isError?: boolean;
}

export type Notify = (notice: Notice) => void;

export function toErrorNotice(error: unknown): Notice {
  return {
    text: error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.",
    isError: true,
  };
}
