"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Monitor, Smartphone, ArrowLeft, Eye, Save } from "lucide-react";
import type { WeddingStatus } from "@happywed/database";
import {
  getThemeEntry,
  type SectionId,
  type WeddingContent,
} from "@happywed/themes";
import { Badge, Button } from "@happywed/ui";
import type { ThemeDefaults } from "@/lib/theme-defaults";
import { fromVietnamDateTimeInput, toVietnamDateTimeInput } from "@/lib/wedding-date";

export interface BuilderTheme {
  id: string;
  code: string;
  name: string;
  defaults: ThemeDefaults;
}

interface BuilderWorkspaceProps {
  /** Null in demo mode: everything works except saving. */
  wedding: { id: string; slug: string; status: WeddingStatus } | null;
  themes: BuilderTheme[];
  initialThemeCode: string;
  initialContent: WeddingContent;
  /** The stored content could not be read, so the defaults are shown instead. */
  contentWasReset?: boolean;
}

type SaveState = { kind: "idle" | "saving" } | { kind: "error"; message: string };

const STATUS_LABELS: Record<WeddingStatus, string> = {
  DRAFT: "Bản nháp",
  PUBLISHED: "Đã xuất bản",
  ARCHIVED: "Đã khóa",
};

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

function TextField({ label, ...inputProps }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block text-xs text-stone-600">
      {label}
      <input
        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900"
        {...inputProps}
      />
    </label>
  );
}

export function BuilderWorkspace({
  wedding,
  themes,
  initialThemeCode,
  initialContent,
  contentWasReset = false,
}: BuilderWorkspaceProps) {
  const router = useRouter();
  const [themeCode, setThemeCode] = React.useState(initialThemeCode);
  const [content, setContent] = React.useState<WeddingContent>(initialContent);
  const [viewport, setViewport] = React.useState<"mobile" | "desktop">("mobile");

  const [saved, setSaved] = React.useState({
    themeCode: initialThemeCode,
    content: initialContent,
  });
  const [saveState, setSaveState] = React.useState<SaveState>({ kind: "idle" });

  const isDirty = content !== saved.content || themeCode !== saved.themeCode;
  const hasNames = Boolean(
    content.heroData.groomName.trim() && content.heroData.brideName.trim(),
  );

  React.useEffect(() => {
    if (!wedding || !isDirty) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [wedding, isDirty]);

  const activeTheme = getThemeEntry(themeCode);
  const ThemeComponent = activeTheme.component;

  function updateHero(patch: Partial<WeddingContent["heroData"]>) {
    setContent((prev) => ({ ...prev, heroData: { ...prev.heroData, ...patch } }));
  }

  function changeTheme(nextCode: string) {
    setThemeCode(nextCode);
    const defaults = themes.find((theme) => theme.code === nextCode)?.defaults;
    if (!defaults) return;
    // A theme is its palette, fonts, opening and rhythm; what the couple chose to show stays theirs
    setContent((prev) => ({
      ...prev,
      colorPalette: defaults.colorPalette ?? prev.colorPalette,
      fonts: defaults.fonts ?? prev.fonts,
      openingStyle: defaults.openingStyle ?? prev.openingStyle,
      sectionOrder: defaults.sectionOrder ?? prev.sectionOrder,
    }));
  }

  function changeWeddingDate(value: string) {
    const next = fromVietnamDateTimeInput(value);
    if (next) updateHero({ weddingDateIso: next.iso, weddingDateLabel: next.label });
  }

  async function handleSave() {
    if (!wedding) return;
    const snapshot = { themeCode, content };
    setSaveState({ kind: "saving" });
    try {
      const response = await fetch(`/api/v1/weddings/${wedding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeId:
            themeCode !== saved.themeCode
              ? themes.find((theme) => theme.code === themeCode)?.id
              : undefined,
          contentJson: content,
        }),
      });
      const json = (await response.json()) as { success: boolean; error?: { message: string } };
      if (!response.ok || !json.success) {
        setSaveState({ kind: "error", message: json.error?.message ?? "Không thể lưu thay đổi." });
        return;
      }
      // Edits made while the request was in flight differ from the snapshot and stay unsaved
      setSaved(snapshot);
      setSaveState({ kind: "idle" });
      // Drop the cached page, or the browser's Back button would reopen the old content
      router.refresh();
    } catch {
      setSaveState({ kind: "error", message: "Lỗi kết nối máy chủ. Vui lòng thử lại." });
    }
  }

  let saveMessage = isDirty ? "Có thay đổi chưa lưu" : "Đã lưu";
  if (!hasNames) saveMessage = "Cần nhập đủ tên hai bạn để lưu";
  else if (saveState.kind === "saving") saveMessage = "Đang lưu...";
  else if (saveState.kind === "error") saveMessage = saveState.message;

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
    <div className="flex min-h-[100dvh] flex-col bg-stone-100 lg:h-[100dvh]">
      <header className="sticky top-0 z-40 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-stone-200 bg-white px-4 py-2">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href={wedding ? "/dashboard" : "/"}>
              <ArrowLeft className="h-4 w-4" /> {wedding ? "Dashboard" : "Trang chủ"}
            </Link>
          </Button>
          {wedding ? (
            <Badge variant={wedding.status === "PUBLISHED" ? "success" : "warning"}>
              {STATUS_LABELS[wedding.status]}
            </Badge>
          ) : (
            <span className="text-sm font-medium text-stone-700">Bản dùng thử</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden rounded-full border border-stone-200 bg-stone-50 p-0.5 lg:flex">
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
            <a
              href={
                wedding ? `/${wedding.slug}` : `/demo-${themeCode.replace(/-01$/, "")}?g=anh-tuan`
              }
              target="_blank"
              rel="noreferrer"
            >
              <Eye className="h-3.5 w-3.5" /> Xem thiệp
            </a>
          </Button>
          {wedding ? (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!isDirty || !hasNames || saveState.kind === "saving"}
            >
              <Save className="h-3.5 w-3.5" /> Lưu thay đổi
            </Button>
          ) : (
            <Button size="sm" asChild>
              <Link href="/dashboard/new">Tạo thiệp của bạn</Link>
            </Button>
          )}
        </div>
      </header>

      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[380px_1fr]">
        {/* Left Panel: Structured Section Editor */}
        <aside className="overflow-y-auto border-r border-stone-200 bg-white p-5">
          <div className="space-y-6">
            {wedding && (
              <p
                role="status"
                className={`text-xs ${
                  saveState.kind === "error" || !hasNames ? "text-red-700" : "text-stone-500"
                }`}
              >
                {saveMessage}
              </p>
            )}
            {contentWasReset && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                Không đọc được nội dung đã lưu nên đang hiển thị nội dung mặc định. Nếu bấm Lưu, nội
                dung cũ sẽ bị thay thế.
              </p>
            )}
            <div>
              <label
                htmlFor="builder-theme"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Mẫu thiệp
              </label>
              <select
                id="builder-theme"
                value={themeCode}
                onChange={(e) => changeTheme(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                {themes.map((entry) => (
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
              <TextField
                label="Tên Chú rể"
                value={content.heroData.groomName}
                maxLength={100}
                onChange={(e) => updateHero({ groomName: e.target.value })}
              />
              <TextField
                label="Tên Cô dâu"
                value={content.heroData.brideName}
                maxLength={100}
                onChange={(e) => updateHero({ brideName: e.target.value })}
              />
              <TextField
                label="Ngày giờ cưới"
                type="datetime-local"
                value={toVietnamDateTimeInput(content.heroData.weddingDateIso)}
                onChange={(e) => changeWeddingDate(e.target.value)}
              />
              <TextField
                label="Ngày cưới hiển thị trên thiệp"
                value={content.heroData.weddingDateLabel}
                onChange={(e) => updateHero({ weddingDateLabel: e.target.value })}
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
