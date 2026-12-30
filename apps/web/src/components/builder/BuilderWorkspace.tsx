"use client";

import * as React from "react";
import Link from "next/link";
import { Monitor, Smartphone, ArrowLeft, Eye } from "lucide-react";
import {
  THEME_REGISTRY,
  getThemeEntry,
  type SectionId,
  type WeddingContent,
} from "@happywed/themes";
import { Button } from "@happywed/ui";

interface BuilderWorkspaceProps {
  weddingId: string;
  initialThemeCode: string;
  initialContent: WeddingContent;
}

const SECTION_LABELS: Record<SectionId, string> = {
  hero: "Ảnh Bìa (Hero)",
  countdown: "Đếm Ngược (Countdown)",
  loveStory: "Chuyện Tình Yêu",
  eventInfo: "Thông Tin Hôn Lễ (2 Nhà)",
  gallery: "Album Ảnh Cưới",
  rsvp: "Xác Nhận Tham Dự (RSVP)",
  guestbook: "Sổ Lưu Bút",
  weddingGift: "Mừng Cưới (VietQR)",
};

export function BuilderWorkspace({
  weddingId,
  initialThemeCode,
  initialContent,
}: BuilderWorkspaceProps) {
  const [themeCode, setThemeCode] = React.useState(initialThemeCode);
  const [content, setContent] = React.useState<WeddingContent>(initialContent);
  const [viewport, setViewport] = React.useState<"mobile" | "desktop">("mobile");

  const activeTheme = getThemeEntry(themeCode);
  const ThemeComponent = activeTheme.component;

  function toggleSection(sectionId: SectionId) {
    setContent((prev) => ({
      ...prev,
      enabledSections: {
        ...prev.enabledSections,
        [sectionId]: !prev.enabledSections[sectionId],
      },
    }));
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-stone-100">
      <header className="flex h-14 items-center justify-between border-b border-stone-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Link>
          </Button>
          <span className="text-sm font-medium text-stone-700">
            Hybrid Builder <span className="text-stone-400">#{weddingId}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-stone-200 bg-stone-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                viewport === "mobile" ? "bg-stone-900 text-white" : "text-stone-600"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile (390px)
            </button>
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                viewport === "desktop" ? "bg-stone-900 text-white" : "text-stone-600"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </button>
          </div>
          <Button size="sm" variant="outline" asChild>
            <Link href={`/demo-${themeCode.replace(/-01$/, "")}?g=anh-tuan`}>
              <Eye className="h-3.5 w-3.5" /> Xem Public
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid flex-1 lg:grid-cols-[380px_1fr]">
        {/* Left Panel: Structured Section Editor */}
        <aside className="overflow-y-auto border-r border-stone-200 bg-white p-5">
          <div className="space-y-6">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Mẫu High-Art (Theme-as-Code)
              </label>
              <select
                value={themeCode}
                onChange={(e) => setThemeCode(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                {Object.values(THEME_REGISTRY).map((entry) => (
                  <option key={entry.code} value={entry.code}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Thông tin Cặp đôi
              </p>
              <input
                value={content.heroData.groomName}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    heroData: { ...prev.heroData, groomName: e.target.value },
                  }))
                }
                placeholder="Tên Chú rể"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <input
                value={content.heroData.brideName}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    heroData: { ...prev.heroData, brideName: e.target.value },
                  }))
                }
                placeholder="Tên Cô dâu"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <input
                value={content.heroData.weddingDateLabel}
                onChange={(e) =>
                  setContent((prev) => ({
                    ...prev,
                    heroData: { ...prev.heroData, weddingDateLabel: e.target.value },
                  }))
                }
                placeholder="Ngày cưới hiển thị"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Bật / Tắt Section
              </p>
              {content.sectionOrder.map((secId) => (
                <label
                  key={secId}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 px-3 py-2 text-sm"
                >
                  <span>{SECTION_LABELS[secId]}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(content.enabledSections[secId])}
                    onChange={() => toggleSection(secId)}
                    className="h-4 w-4 accent-stone-900"
                  />
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Panel: Live Preview Canvas */}
        <main className="flex items-start justify-center overflow-y-auto p-6">
          <div
            className={`overflow-hidden rounded-[2rem] border border-stone-300 bg-white shadow-2xl transition-all ${
              viewport === "mobile" ? "w-[390px] max-w-full" : "w-full max-w-3xl"
            }`}
          >
            <ThemeComponent
              data={content}
              guest={{ name: "Anh Tuấn & Gia đình", code: "preview" }}
              isPreview
            />
          </div>
        </main>
      </div>
    </div>
  );
}
