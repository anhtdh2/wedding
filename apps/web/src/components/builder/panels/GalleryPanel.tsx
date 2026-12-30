"use client";

import { Trash2 } from "lucide-react";
import type { WeddingContent } from "@happywed/themes";
import { createId } from "@/lib/create-id";
import { getImageQuota } from "@/lib/package-tiers";
import { ASPECTS, type AspectOption } from "../CropDialog";
import { ImageUploadButton } from "../ImageUploadButton";
import { SortableList } from "../SortableList";
import type { ContentPanelProps } from "../types";
import type { UploadedMedia } from "../upload-context";

type GalleryImage = WeddingContent["gallery"][number];

const GALLERY_ASPECTS = [ASPECTS.portrait, ASPECTS.square];

const THUMB_CLASSES: Record<GalleryImage["aspectRatio"], string> = {
  portrait: "aspect-[3/4]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
};

export function GalleryPanel({
  content,
  onChange,
  packageTier,
}: ContentPanelProps & { packageTier: string }) {
  const quota = getImageQuota(packageTier);
  const remaining = Math.max(0, quota - content.gallery.length);

  function addImage(media: UploadedMedia, aspect: AspectOption | null) {
    const image: GalleryImage = {
      id: createId(),
      url: media.originalUrl,
      thumbUrl: media.thumbUrl,
      aspectRatio: aspect?.id === "square" ? "square" : "portrait",
    };
    onChange((prev) => ({ ...prev, gallery: [...prev.gallery, image] }));
  }

  function setCaption(id: string, caption: string) {
    onChange((prev) => ({
      ...prev,
      gallery: prev.gallery.map((image) => (image.id === id ? { ...image, caption } : image)),
    }));
  }

  return (
    <>
      <div className="flex items-center justify-between text-xs text-stone-600">
        <span>
          Đã dùng <strong className="tabular-nums">{content.gallery.length}/{quota}</strong> ảnh
        </span>
        <span>Gói {packageTier}</span>
      </div>
      {remaining === 0 && (
        <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Album đã đủ {quota} ảnh của gói {packageTier}. Hãy xóa bớt ảnh hoặc nâng cấp gói để thêm.
        </p>
      )}

      <SortableList
        layout="grid"
        items={content.gallery}
        getLabel={(image) => image.caption || "ảnh"}
        onReorder={(gallery) => onChange((prev) => ({ ...prev, gallery }))}
        className="grid grid-cols-2 gap-2"
        renderItem={(image, controls, index) => (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <img
              src={image.thumbUrl ?? image.url}
              alt={image.caption || `Ảnh ${index + 1}`}
              className={`w-full object-cover ${THUMB_CLASSES[image.aspectRatio]}`}
            />
            <div className="flex items-center justify-between px-1">
              {controls}
              <button
                type="button"
                aria-label={`Xóa ảnh ${index + 1}`}
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    gallery: prev.gallery.filter((item) => item.id !== image.id),
                  }))
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <input
              value={image.caption ?? ""}
              maxLength={120}
              placeholder="Chú thích"
              aria-label={`Chú thích ảnh ${index + 1}`}
              onChange={(event) => setCaption(image.id, event.target.value)}
              className="w-full border-t border-stone-100 px-2 py-1.5 text-xs outline-none focus:bg-stone-50"
            />
          </div>
        )}
      />

      <ImageUploadButton
        label="Thêm ảnh vào album"
        type="IMAGE"
        aspects={GALLERY_ASPECTS}
        maxFiles={remaining}
        disabled={remaining === 0}
        onUploaded={addImage}
      />
    </>
  );
}
