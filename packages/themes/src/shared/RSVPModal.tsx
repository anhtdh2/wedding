"use client";

import * as React from "react";
import { X } from "lucide-react";
import type { CeremonyMode } from "../schema";

interface RSVPModalProps {
  open: boolean;
  onClose: () => void;
  slug?: string;
  defaultGuestName?: string;
  guestCode?: string;
  ceremonyMode: CeremonyMode;
  isPreview?: boolean;
}

type AttendingSide = "GROOM" | "BRIDE" | "BOTH";

/** An invitation of one family has a single party, so there is nothing to choose. */
const DEFAULT_SIDES: Record<CeremonyMode, AttendingSide> = {
  COMBINED: "BOTH",
  GROOM_ONLY: "GROOM",
  BRIDE_ONLY: "BRIDE",
};

export function RSVPModal({
  open,
  onClose,
  slug,
  defaultGuestName = "",
  guestCode,
  ceremonyMode,
  isPreview = false,
}: RSVPModalProps) {
  const [name, setName] = React.useState(defaultGuestName);
  const [phone, setPhone] = React.useState("");
  const [rsvpStatus, setRsvpStatus] = React.useState<"ATTENDING" | "NOT_ATTENDING" | "MAYBE">("ATTENDING");
  const [attendingCount, setAttendingCount] = React.useState(1);
  const [sideAttending, setSideAttending] = React.useState(DEFAULT_SIDES[ceremonyMode]);
  const [note, setNote] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isPreview || !slug) {
      setFeedback("Đây là bản xem thử nên chưa lưu phản hồi. Thiệp xuất bản rồi thì khách gửi được ngay.");
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/v1/public/weddings/${encodeURIComponent(slug)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestCode,
          name,
          phone: phone || undefined,
          rsvpStatus,
          attendingCount: Number(attendingCount),
          sideAttending,
          note: note || undefined,
        }),
      });
      const json = (await response.json()) as { success: boolean; error?: { message: string } };
      if (!response.ok || !json.success) {
        setFeedback(json.error?.message ?? "Không thể gửi xác nhận. Vui lòng thử lại.");
      } else {
        setFeedback("Cảm ơn bạn đã xác nhận tham dự!");
      }
    } catch {
      setFeedback("Lỗi kết nối mạng. Vui lòng thử lại sau.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hw-rsvp-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-xs sm:items-center"
    >
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 text-stone-900 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 id="hw-rsvp-title" className="text-lg font-semibold">
            Bạn có đến chung vui không?
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="-m-1 flex h-10 w-10 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="mb-1 block font-medium text-stone-700">Họ và tên</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Văn A"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base outline-none focus:border-stone-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-stone-700">Số điện thoại</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xx xxx xxx"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base outline-none focus:border-stone-900"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-stone-700">Số người (gồm bạn)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={attendingCount}
                onChange={(e) => setAttendingCount(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base outline-none focus:border-stone-900"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-stone-700">Trạng thái</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "ATTENDING", label: "Sẽ tham dự" },
                { value: "MAYBE", label: "Chưa chắc" },
                { value: "NOT_ATTENDING", label: "Rất tiếc" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRsvpStatus(opt.value as typeof rsvpStatus)}
                  className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                    rsvpStatus === opt.value
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-300 bg-white text-stone-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {ceremonyMode === "COMBINED" && (
            <div>
              <label className="mb-1 block font-medium text-stone-700">Tham dự tiệc</label>
              <select
                value={sideAttending}
                onChange={(e) => setSideAttending(e.target.value as typeof sideAttending)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base outline-none focus:border-stone-900"
              >
                <option value="BOTH">Cả hai bên gia đình</option>
                <option value="GROOM">Tiệc Nhà Trai</option>
                <option value="BRIDE">Tiệc Nhà Gái</option>
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium text-stone-700">
              Ghi chú (ăn chay, dị ứng...)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: 1 suất ăn chay..."
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base outline-none focus:border-stone-900"
            />
          </div>

          {feedback && (
            <p className="rounded-xl bg-stone-100 px-3 py-2 text-xs text-stone-800">{feedback}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-stone-900 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Đang gửi..." : "Gửi xác nhận"}
          </button>
        </form>
      </div>
    </div>
  );
}
