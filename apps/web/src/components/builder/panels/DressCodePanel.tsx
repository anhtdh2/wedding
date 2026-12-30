"use client";

import { Plus, X } from "lucide-react";
import { DRESS_CODE_COLORS, type DressCode } from "@happywed/themes";
import { Button } from "@happywed/ui";
import { DEFAULT_DRESS_CODE } from "@/lib/design-presets";
import { TextAreaField, TextField } from "../fields";
import type { ContentPanelProps } from "../types";

export function DressCodePanel({ content, onChange }: ContentPanelProps) {
  const { dressCode } = content;

  function setDressCode(update: (previous: DressCode) => DressCode | undefined) {
    onChange((prev) => ({ ...prev, dressCode: update(prev.dressCode ?? DEFAULT_DRESS_CODE) }));
  }

  if (!dressCode) {
    return (
      <>
        <p className="text-sm text-stone-600">
          Gợi ý tông màu để khách mặc đồng bộ, lên ảnh đẹp hơn.
        </p>
        <Button size="sm" variant="outline" onClick={() => setDressCode((prev) => prev)}>
          <Plus className="h-3.5 w-3.5" /> Thêm gợi ý trang phục
        </Button>
      </>
    );
  }

  return (
    <>
      <TextField
        label="Tiêu đề"
        value={dressCode.title}
        maxLength={80}
        onChange={(event) => setDressCode((prev) => ({ ...prev, title: event.target.value }))}
      />
      <TextAreaField
        label="Lời nhắn"
        rows={2}
        value={dressCode.note}
        maxLength={300}
        onChange={(event) => setDressCode((prev) => ({ ...prev, note: event.target.value }))}
      />
      <div>
        <p className="text-xs text-stone-600">
          Màu gợi ý (từ {DRESS_CODE_COLORS.min} đến {DRESS_CODE_COLORS.max} màu)
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          {dressCode.colors.map((color, index) => (
            <span key={index} className="relative">
              <input
                type="color"
                value={color}
                aria-label={`Màu ${index + 1}`}
                onChange={(event) => {
                  const next = event.target.value;
                  setDressCode((prev) => ({
                    ...prev,
                    colors: prev.colors.map((item, i) => (i === index ? next : item)),
                  }));
                }}
                className="h-11 w-11 cursor-pointer rounded-full border border-stone-300 p-0.5 [&::-moz-color-swatch]:rounded-full [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch-wrapper]:p-0"
              />
              {dressCode.colors.length > DRESS_CODE_COLORS.min && (
                <button
                  type="button"
                  aria-label={`Bỏ màu ${index + 1}`}
                  onClick={() =>
                    setDressCode((prev) => ({
                      ...prev,
                      colors: prev.colors.filter((_, i) => i !== index),
                    }))
                  }
                  className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </span>
          ))}
          {dressCode.colors.length < DRESS_CODE_COLORS.max && (
            <button
              type="button"
              aria-label="Thêm màu"
              onClick={() => setDressCode((prev) => ({ ...prev, colors: [...prev.colors, "#C9B8A8"] }))}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-stone-400 text-stone-600"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      <Button size="sm" variant="ghost" onClick={() => setDressCode(() => undefined)}>
        Bỏ mục trang phục
      </Button>
    </>
  );
}
