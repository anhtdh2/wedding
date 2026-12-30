"use client";

import * as React from "react";
import { X } from "lucide-react";
import type { CeremonyMode } from "../schema";
import { useInvitation } from "./invitation-context";
import { RSVPThanks, type AttendingSide, type RsvpStatus } from "./RSVPThanks";
import { useEscape } from "./use-escape";

/** An invitation of one family has a single party, so there is nothing to choose. */
const DEFAULT_SIDES: Record<CeremonyMode, AttendingSide> = {
  COMBINED: "BOTH",
  GROOM_ONLY: "GROOM",
  BRIDE_ONLY: "BRIDE",
};

export function RSVPModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, guest, slug, isPreview, isDraft } = useInvitation();
  const { ceremonyMode } = data;
  const isTrial = isPreview || isDraft || !slug;
  const [name, setName] = React.useState(guest?.name ?? "");
  const [phone, setPhone] = React.useState("");
  const [rsvpStatus, setRsvpStatus] = React.useState<RsvpStatus>("ATTENDING");
  const [attendingCount, setAttendingCount] = React.useState(1);
  const [sideAttending, setSideAttending] = React.useState(DEFAULT_SIDES[ceremonyMode]);
  const [note, setNote] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [isAnswered, setIsAnswered] = React.useState(false);

  useEscape(open, onClose);

  if (!open) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFeedback(null);
    if (isTrial) return setIsAnswered(true);

    setSubmitting(true);
    try {
      const response = await fetch(`/api/v1/public/weddings/${encodeURIComponent(slug)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestCode: guest?.code,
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
        setIsAnswered(true);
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
      <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto hw-paper rounded-3xl bg-(--hw-surface) p-6 text-(--hw-text) shadow-2xl">
        <div className={`flex items-center ${isAnswered ? "justify-end" : "mb-4 justify-between"}`}>
          {!isAnswered && (
            <h3 id="hw-rsvp-title" className="hw-display text-2xl leading-snug">
              Bạn có đến chung vui không?
            </h3>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="-m-1 flex h-10 w-10 items-center justify-center rounded-full text-(--hw-muted) hover:bg-(--hw-text)/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isAnswered ? (
          <RSVPThanks
            guestName={name}
            status={rsvpStatus}
            side={sideAttending}
            isTrial={isTrial}
            onEdit={() => setIsAnswered(false)}
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block text-(--hw-muted)">Họ và tên</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full rounded-xl border border-(--hw-text)/25 bg-(--hw-surface) px-3 py-2 text-base outline-none focus:border-(--hw-primary)"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-(--hw-muted)">Số điện thoại</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  className="w-full rounded-xl border border-(--hw-text)/25 bg-(--hw-surface) px-3 py-2 text-base outline-none focus:border-(--hw-primary)"
                />
              </div>
              <div>
                <label className="mb-1 block text-(--hw-muted)">Số người (gồm bạn)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={attendingCount}
                  onChange={(e) => setAttendingCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-(--hw-text)/25 bg-(--hw-surface) px-3 py-2 text-base outline-none focus:border-(--hw-primary)"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-(--hw-muted)">Trạng thái</label>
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
                        ? "border-(--hw-accent) bg-(--hw-primary) text-(--hw-on-primary)"
                        : "border-(--hw-text)/25"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {ceremonyMode === "COMBINED" && (
              <div>
                <label className="mb-1 block text-(--hw-muted)">Tham dự tiệc</label>
                <select
                  value={sideAttending}
                  onChange={(e) => setSideAttending(e.target.value as typeof sideAttending)}
                  className="w-full rounded-xl border border-(--hw-text)/25 bg-(--hw-surface) px-3 py-2 text-base outline-none focus:border-(--hw-primary)"
                >
                  <option value="BOTH">Cả hai bên gia đình</option>
                  <option value="GROOM">Tiệc Nhà Trai</option>
                  <option value="BRIDE">Tiệc Nhà Gái</option>
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-(--hw-muted)">
                Ghi chú (ăn chay, dị ứng...)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: 1 suất ăn chay..."
                className="w-full rounded-xl border border-(--hw-text)/25 bg-(--hw-surface) px-3 py-2 text-base outline-none focus:border-(--hw-primary)"
              />
            </div>

            {feedback && (
              <p role="alert" className="rounded-xl bg-(--hw-text)/10 px-3 py-2 text-sm">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-(--hw-primary) py-3 ring-1 ring-(--hw-accent)/50 text-sm font-medium text-(--hw-on-primary) transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Đang gửi..." : "Gửi xác nhận"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
