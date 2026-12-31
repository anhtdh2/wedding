"use client";

import * as React from "react";
import type { PublicWishItem, WeddingThemeProps } from "../types";

export interface Guestbook {
  name: string;
  setName: (value: string) => void;
  message: string;
  setMessage: (value: string) => void;
  wishes: PublicWishItem[];
  notice: string | null;
  isSending: boolean;
  submit: (event: React.FormEvent) => Promise<void>;
}

type GuestbookOptions = Pick<
  WeddingThemeProps,
  "slug" | "guest" | "wishes" | "isPreview" | "isDraft"
>;

interface WishResponse {
  success: boolean;
  data?: PublicWishItem & { isApproved: boolean };
  error?: { message: string };
}

export function useGuestbook({
  slug,
  guest,
  wishes: initialWishes = [],
  isPreview,
  isDraft,
}: GuestbookOptions): Guestbook {
  const [name, setName] = React.useState(guest?.name ?? "");
  const [message, setMessage] = React.useState("");
  const [wishes, setWishes] = React.useState(initialWishes);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [isSending, setIsSending] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const guestName = name.trim();
    const text = message.trim();
    if (isSending) return;
    if (!guestName) return setNotice("Bạn cho cô dâu chú rể biết tên nhé.");
    if (text.length < 2) return setNotice("Bạn viết đôi lời chúc rồi gửi nhé.");

    if (isPreview || isDraft || !slug) {
      const createdAt = new Date().toISOString();
      setWishes((prev) => [{ id: `preview-${createdAt}`, guestName, message: text, createdAt }, ...prev]);
      setMessage("");
      setNotice(
        isDraft
          ? "Bản nháp xem thử: lời chúc sẽ được lưu sau khi thiệp xuất bản."
          : "Đã thêm vào bản xem thử.",
      );
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch(`/api/v1/public/weddings/${encodeURIComponent(slug)}/wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName, message: text }),
      });
      const { success, data, error } = (await response.json()) as WishResponse;
      if (!success || !data) {
        setNotice(error?.message ?? "Không thể gửi lời chúc.");
        return;
      }
      if (data.isApproved) setWishes((prev) => [data, ...prev]);
      setNotice(
        data.isApproved
          ? "Cảm ơn lời chúc tốt đẹp của bạn!"
          : "Lời chúc đã được gửi và đang chờ cặp đôi duyệt.",
      );
      setMessage("");
    } catch {
      setNotice("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setIsSending(false);
    }
  }

  return { name, setName, message, setMessage, wishes, notice, isSending, submit };
}
