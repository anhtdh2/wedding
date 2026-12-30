import type { WeddingStatus } from "@happywed/database";
import type { BadgeProps } from "@happywed/ui";

export const WEDDING_STATUS_BADGES: Record<
  WeddingStatus,
  { label: string; variant: BadgeProps["variant"] }
> = {
  DRAFT: { label: "Bản nháp", variant: "warning" },
  PUBLISHED: { label: "Đã xuất bản", variant: "success" },
  ARCHIVED: { label: "Đã khóa", variant: "outline" },
};
