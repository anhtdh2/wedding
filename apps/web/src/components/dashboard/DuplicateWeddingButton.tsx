"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import type { CeremonyMode } from "@happywed/themes";
import { Button } from "@happywed/ui";

interface DuplicateWeddingButtonProps {
  weddingId: string;
  coupleName: string;
}

const MODES: Array<{ value: CeremonyMode; label: string; hint: string }> = [
  { value: "GROOM_ONLY", label: "Thiệp Nhà Trai", hint: "Chỉ hiển thị Lễ Thành Hôn" },
  { value: "BRIDE_ONLY", label: "Thiệp Nhà Gái", hint: "Chỉ hiển thị Lễ Vu Quy" },
  { value: "COMBINED", label: "Thiệp Gộp", hint: "Hiển thị cả hai lễ" },
];

export function DuplicateWeddingButton({ weddingId, coupleName }: DuplicateWeddingButtonProps) {
  const router = useRouter();
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const [mode, setMode] = React.useState<CeremonyMode>("GROOM_ONLY");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function openDialog() {
    setError(null);
    dialogRef.current?.showModal();
  }

  async function handleDuplicate(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/weddings/${weddingId}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ceremonyMode: mode }),
      });
      const json = (await response.json()) as { success: boolean; error?: { message: string } };
      if (!response.ok || !json.success) {
        setError(json.error?.message ?? "Không thể nhân bản thiệp.");
        return;
      }
      dialogRef.current?.close();
      router.refresh();
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={openDialog}>
        <Copy className="h-3.5 w-3.5" /> Nhân bản
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-stone-900 shadow-2xl backdrop:bg-black/50"
      >
        <form onSubmit={handleDuplicate}>
          <h2 id={titleId} className="text-xl font-light [font-family:var(--font-display-serif)]">
            Nhân bản thiệp {coupleName}
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Bản sao là một bản nháp mới với đường dẫn riêng, thiệp gốc giữ nguyên.
          </p>

          <fieldset className="mt-4 space-y-2">
            <legend className="sr-only">Chọn loại thiệp</legend>
            {MODES.map((item) => (
              <label
                key={item.value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-stone-200 px-4 py-3 text-sm has-checked:border-stone-900 has-checked:bg-stone-50"
              >
                <input
                  type="radio"
                  name="ceremonyMode"
                  value={item.value}
                  checked={mode === item.value}
                  onChange={() => setMode(item.value)}
                  className="h-4 w-4 accent-stone-900"
                />
                <span>
                  <span className="block font-medium">{item.label}</span>
                  <span className="block text-xs text-stone-500">{item.hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => dialogRef.current?.close()}
            >
              Hủy
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Đang nhân bản..." : "Nhân bản thiệp"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
