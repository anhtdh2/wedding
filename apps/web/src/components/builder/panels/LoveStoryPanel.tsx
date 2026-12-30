"use client";

import { Plus, Trash2 } from "lucide-react";
import type { WeddingContent } from "@happywed/themes";
import { Button } from "@happywed/ui";
import { createId } from "@/lib/create-id";
import { ASPECTS } from "../CropDialog";
import { TextAreaField, TextField } from "../fields";
import { ImageUploadButton } from "../ImageUploadButton";
import { SortableList } from "../SortableList";
import type { ContentPanelProps } from "../types";

type Chapter = WeddingContent["loveStory"][number];

export function LoveStoryPanel({ content, onChange }: ContentPanelProps) {
  function edit(id: string, patch: Partial<Chapter>) {
    onChange((prev) => ({
      ...prev,
      loveStory: prev.loveStory.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  return (
    <>
      <SortableList
        items={content.loveStory}
        getLabel={(chapter) => chapter.title || "mốc kỷ niệm"}
        onReorder={(loveStory) => onChange((prev) => ({ ...prev, loveStory }))}
        className="space-y-3"
        renderItem={(chapter, controls) => (
          <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-3">
            <div className="flex items-center justify-between">
              {controls}
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Xóa ${chapter.title || "mốc kỷ niệm"}`}
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    loveStory: prev.loveStory.filter((item) => item.id !== chapter.id),
                  }))
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <TextField
              label="Thời gian"
              value={chapter.dateLabel}
              maxLength={60}
              placeholder="Mùa Thu 2023"
              onChange={(e) => edit(chapter.id, { dateLabel: e.target.value })}
            />
            <TextField
              label="Tiêu đề"
              value={chapter.title}
              maxLength={100}
              placeholder="Lần đầu gặp gỡ"
              onChange={(e) => edit(chapter.id, { title: e.target.value })}
            />
            <TextAreaField
              label="Câu chuyện"
              value={chapter.story}
              maxLength={1000}
              onChange={(e) => edit(chapter.id, { story: e.target.value })}
            />
            <div className="flex items-start gap-3">
              {chapter.imageUrl && (
                <img
                  src={chapter.imageUrl}
                  alt=""
                  className="aspect-[3/4] w-14 rounded-lg object-cover"
                />
              )}
              <div className="flex flex-wrap gap-2">
                <ImageUploadButton
                  label={chapter.imageUrl ? "Đổi ảnh" : "Thêm ảnh"}
                  type="STORY"
                  aspects={[ASPECTS.portrait]}
                  onUploaded={(media) => edit(chapter.id, { imageUrl: media.mobileUrl })}
                />
                {chapter.imageUrl && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => edit(chapter.id, { imageUrl: undefined })}
                  >
                    Gỡ ảnh
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          onChange((prev) => ({
            ...prev,
            loveStory: [
              ...prev.loveStory,
              { id: createId(), dateLabel: "", title: "", story: "" },
            ],
          }))
        }
      >
        <Plus className="h-4 w-4" /> Thêm mốc kỷ niệm
      </Button>
    </>
  );
}
