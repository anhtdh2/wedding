"use client";

import { SITE_HOST } from "@/lib/brand";
import { defaultOgTitle, DEFAULT_OG_DESCRIPTION, MAX_OG_DESCRIPTION_LENGTH, MAX_OG_TITLE_LENGTH } from "@/lib/og";
import { ASPECTS } from "../CropDialog";
import { TextAreaField, TextField } from "../fields";
import { ImageUploadButton } from "../ImageUploadButton";
import type { UpdateSettings, WeddingSettings } from "../types";

interface SharePanelProps {
  settings: WeddingSettings;
  onSettingsChange: UpdateSettings;
  groomName: string;
  brideName: string;
  slug: string;
}

export function SharePanel({
  settings,
  onSettingsChange,
  groomName,
  brideName,
  slug,
}: SharePanelProps) {
  const fallbackTitle = defaultOgTitle(groomName, brideName);

  return (
    <>
      <div>
        <p className="mb-1 text-xs text-stone-600">Xem trước khi dán link vào Zalo</p>
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
          {settings.ogImage ? (
            <img
              src={settings.ogImage}
              alt="Ảnh thẻ chia sẻ"
              className="aspect-[1200/630] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[1200/630] items-center justify-center bg-stone-200 px-6 text-center text-xs text-stone-600">
              Chưa có ảnh. Tải ảnh bìa hoặc chọn ảnh riêng cho thẻ.
            </div>
          )}
          <div className="space-y-1 p-3">
            <p className="line-clamp-2 text-sm font-semibold break-words text-stone-900">
              {settings.ogTitle.trim() || fallbackTitle}
            </p>
            <p className="line-clamp-2 text-xs break-words text-stone-600">
              {settings.ogDescription.trim() || DEFAULT_OG_DESCRIPTION}
            </p>
            <p className="truncate text-xs text-stone-400">{SITE_HOST}/{slug}</p>
          </div>
        </div>
      </div>

      <TextField
        label="Tiêu đề thẻ"
        value={settings.ogTitle}
        maxLength={MAX_OG_TITLE_LENGTH}
        placeholder={fallbackTitle}
        onChange={(event) => onSettingsChange({ ogTitle: event.target.value })}
      />
      <TextAreaField
        label="Mô tả thẻ"
        value={settings.ogDescription}
        maxLength={MAX_OG_DESCRIPTION_LENGTH}
        placeholder={DEFAULT_OG_DESCRIPTION}
        onChange={(event) => onSettingsChange({ ogDescription: event.target.value })}
      />
      <ImageUploadButton
        label="Chọn ảnh riêng cho thẻ"
        type="COVER"
        aspects={[ASPECTS.share]}
        includeOg
        onUploaded={(media) => onSettingsChange({ ogImage: media.ogUrl })}
      />
    </>
  );
}
