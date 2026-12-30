import type { Wish } from "@happywed/database";

export const WISH_SELECT = {
  id: true,
  guestName: true,
  message: true,
  isApproved: true,
  createdAt: true,
} as const;

/** A wish as the dashboard receives it: dates are ISO strings. */
export interface WishRecord {
  id: string;
  guestName: string;
  message: string;
  isApproved: boolean;
  createdAt: string;
}

export function toWishRecord(wish: Pick<Wish, keyof typeof WISH_SELECT>): WishRecord {
  return { ...wish, createdAt: wish.createdAt.toISOString() };
}
