"use client";

import * as React from "react";
import Cropper from "react-easy-crop";
import { Button } from "@happywed/ui";
import { cropImage, type CropArea } from "@/lib/crop-image";
import { FieldError } from "./fields";

export interface AspectOption {
  id: "portrait" | "square" | "landscape" | "share";
  label: string;
  ratio: number;
}

export const ASPECTS = {
  portrait: { id: "portrait", label: "Dọc 3:4", ratio: 3 / 4 },
  square: { id: "square", label: "Vuông 1:1", ratio: 1 },
  landscape: { id: "landscape", label: "Ngang 4:3", ratio: 4 / 3 },
  share: { id: "share", label: "Thẻ Zalo 1200×630", ratio: 1200 / 630 },
} as const satisfies Record<string, AspectOption>;

interface CropDialogProps {
  src: string;
  aspects: readonly AspectOption[];
  /** E.g. "Ảnh 2/5" when several photos are cropped in a row. */
  progress?: string;
  onCancel: () => void;
  /** Rejects with a message for the user; the dialog then stays open. */
  onConfirm: (cropped: Blob, aspect: AspectOption) => Promise<void>;
}

export function CropDialog({ src, aspects, progress, onCancel, onConfirm }: CropDialogProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const [aspect, setAspect] = React.useState<AspectOption>(aspects[0]!);
  const [crop, setCrop] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [area, setArea] = React.useState<CropArea | null>(null);
  const [isBusy, setIsBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function handleConfirm() {
    if (!area) return;
    setIsBusy(true);
    setError(null);
    try {
      await onConfirm(await cropImage(src, area), aspect);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tải ảnh lên.");
      setIsBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Cắt ảnh"
      onCancel={(event) => {
        event.preventDefault();
        if (!isBusy) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 text-stone-900 shadow-2xl backdrop:bg-black/60"
    >
      <div className="space-y-4 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-xl [font-family:var(--font-display-serif)]">Cắt ảnh</h2>
          {progress && <span className="text-xs text-stone-500">{progress}</span>}
        </div>

        <div className="relative h-[min(50dvh,420px)] overflow-hidden rounded-xl bg-stone-900">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={aspect.ratio}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
          />
        </div>

        {aspects.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {aspects.map((option) => (
              <Button
                key={option.id}
                size="sm"
                variant={option.id === aspect.id ? "primary" : "outline"}
                aria-pressed={option.id === aspect.id}
                onClick={() => setAspect(option)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        )}

        <label className="flex items-center gap-3 text-xs text-stone-600">
          Phóng to
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="flex-1 accent-stone-900"
          />
        </label>

        <FieldError>{error}</FieldError>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={isBusy}>
            Hủy
          </Button>
          <Button size="sm" onClick={handleConfirm} disabled={!area || isBusy}>
            {isBusy ? "Đang tải lên..." : "Cắt & tải lên"}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
