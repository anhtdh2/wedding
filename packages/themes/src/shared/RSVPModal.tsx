"use client";

import * as React from "react";
import { Minus, Plus, X } from "lucide-react";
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

const MAX_GUESTS = 10;

const FIELD_CLASSES =
  "w-full rounded-xl border border-(--hw-text)/25 bg-(--hw-surface) px-3 py-2.5 text-base outline-none transition-shadow placeholder:text-(--hw-muted)/70 focus:border-(--hw-accent) focus:ring-4 focus:ring-(--hw-accent)/20";

const STATUS_CHOICES: Array<{ value: RsvpStatus; label: string }> = [
  { value: "ATTENDING", label: "Sẽ tham dự" },
  { value: "MAYBE", label: "Chưa chắc" },
  { value: "NOT_ATTENDING", label: "Rất tiếc" },
];

const SIDE_CHOICES: Array<{ value: AttendingSide; label: string }> = [
  { value: "BOTH", label: "Cả hai tiệc" },
  { value: "GROOM", label: "Nhà trai" },
  { value: "BRIDE", label: "Nhà gái" },
];

/** A few answers side by side, in the colors of the invitation. */
function Choices<Value extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: Array<{ value: Value; label: string }>;
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-(--hw-muted)">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            aria-pressed={choice.value === value}
            onClick={() => onChange(choice.value)}
            className={`min-h-11 rounded-xl border px-2 py-2 text-[0.8125rem] leading-tight font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--hw-accent) ${
              choice.value === value
                ? "border-(--hw-accent) bg-(--hw-primary) text-(--hw-on-primary)"
                : "border-(--hw-text)/25 hover:border-(--hw-accent)"
            }`}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const STEP_CLASSES =
  "flex w-11 shrink-0 items-center justify-center text-(--hw-text) transition-opacity focus-visible:outline-2 focus-visible:outline-(--hw-accent) disabled:opacity-30";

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
    if (!name.trim()) return setFeedback("Bạn cho cô dâu chú rể biết tên nhé.");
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
          attendingCount,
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
          <form noValidate onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label htmlFor="hw-rsvp-name" className="mb-1 block text-(--hw-muted)">Họ và tên</label>
              <input
                id="hw-rsvp-name"
                autoComplete="name"
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className={FIELD_CLASSES}
              />
            </div>

            <div className="grid grid-cols-2 items-end gap-3">
              <div>
                <label htmlFor="hw-rsvp-phone" className="mb-1 block text-(--hw-muted)">Số điện thoại</label>
                <input
                  id="hw-rsvp-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  className={FIELD_CLASSES}
                />
              </div>
              <div>
                <p className="mb-1 text-(--hw-muted)">Số người (gồm bạn)</p>
                <div role="group" aria-label="Số người, gồm bạn" className="flex rounded-xl border border-(--hw-text)/25">
                  <button
                    type="button"
                    aria-label="Bớt một người"
                    disabled={attendingCount <= 1}
                    onClick={() => setAttendingCount((count) => count - 1)}
                    className={STEP_CLASSES}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <output aria-live="polite" className="flex-1 py-2.5 text-center text-base tabular-nums">
                    {attendingCount}
                  </output>
                  <button
                    type="button"
                    aria-label="Thêm một người"
                    disabled={attendingCount >= MAX_GUESTS}
                    onClick={() => setAttendingCount((count) => count + 1)}
                    className={STEP_CLASSES}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <Choices label="Bạn đến được không" choices={STATUS_CHOICES} value={rsvpStatus} onChange={setRsvpStatus} />

            {ceremonyMode === "COMBINED" && (
              <Choices label="Bạn dự tiệc nào" choices={SIDE_CHOICES} value={sideAttending} onChange={setSideAttending} />
            )}

            <div>
              <label htmlFor="hw-rsvp-note" className="mb-1 block text-(--hw-muted)">
                Ghi chú (ăn chay, dị ứng...)
              </label>
              <textarea
                id="hw-rsvp-note"
                autoComplete="off"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: 1 suất ăn chay..."
                className={FIELD_CLASSES}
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
