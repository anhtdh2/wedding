"use client";

import type { SectionId } from "@happywed/themes";
import { SortableList } from "../SortableList";
import type { ContentPanelProps } from "../types";

const SECTION_LABELS: Record<SectionId, string> = {
  hero: "Ảnh bìa",
  countdown: "Đếm ngược",
  loveStory: "Chuyện tình yêu",
  eventInfo: "Thông tin 2 lễ",
  gallery: "Album ảnh cưới",
  rsvp: "Xác nhận tham dự",
  guestbook: "Sổ lưu bút",
  weddingGift: "Mừng cưới VietQR",
};

export function LayoutPanel({ content, onChange }: ContentPanelProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-stone-500">
        Kéo để đổi thứ tự, hoặc dùng nút mũi tên. Bỏ chọn để ẩn mục khỏi thiệp.
      </p>
      <SortableList
        items={content.sectionOrder.map((id) => ({ id }))}
        getLabel={({ id }) => SECTION_LABELS[id]}
        onReorder={(items) =>
          onChange((prev) => ({ ...prev, sectionOrder: items.map((item) => item.id) }))
        }
        className="space-y-2"
        renderItem={({ id }, controls) => (
          <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white py-1 pr-3 pl-1">
            {controls}
            <label className="flex flex-1 cursor-pointer items-center justify-between gap-2 py-1 text-sm">
              {SECTION_LABELS[id]}
              <input
                type="checkbox"
                checked={Boolean(content.enabledSections[id])}
                onChange={(event) => {
                  const isShown = event.target.checked;
                  onChange((prev) => ({
                    ...prev,
                    enabledSections: { ...prev.enabledSections, [id]: isShown },
                  }));
                }}
                className="h-4 w-4 accent-stone-900"
              />
            </label>
          </div>
        )}
      />
    </div>
  );
}
