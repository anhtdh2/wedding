"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, Monitor, Pencil, Rocket, Save, Smartphone, Users } from "lucide-react";
import type { WeddingContent } from "@happywed/themes";
import { getDemoSlug } from "@happywed/themes/families";
import { Badge, Button, cn } from "@happywed/ui";
import { useAutoSave, type AutoSaveState } from "@/hooks/use-auto-save";
import { WeddingBackdrop } from "@/components/festive/WeddingBackdrop";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { requestApi } from "@/lib/api-client";
import { coupleDraft, formatCouple } from "@/lib/couple-draft";
import { getChoicesFor } from "@/lib/design-choices";
import { designDraft, saveDesignDraft } from "@/lib/design-draft";
import { isSameFonts, isSamePalette } from "@/lib/design-presets";
import { getMusicTitle } from "@/lib/music-library";
import { getCheckoutLabel, getImageQuota, isThemeLocked } from "@/lib/package-tiers";
import { defaultOgTitle } from "@/lib/og";
import { getCreateWeddingHref } from "@/lib/theme-copy";
import { WEDDING_STATUS_BADGES } from "@/lib/wedding-status";
import { PanelSection } from "./fields";
import { LivePreview } from "./LivePreview";
import { DesignPanel } from "./panels/DesignPanel";
import { DressCodePanel } from "./panels/DressCodePanel";
import { EventsPanel } from "./panels/EventsPanel";
import { FamiliesPanel } from "./panels/FamiliesPanel";
import { GalleryPanel } from "./panels/GalleryPanel";
import { GiftPanel } from "./panels/GiftPanel";
import { HeroPanel } from "./panels/HeroPanel";
import { LayoutPanel } from "./panels/LayoutPanel";
import { LoveStoryPanel } from "./panels/LoveStoryPanel";
import { MusicPanel } from "./panels/MusicPanel";
import { SettingsPanel } from "./panels/SettingsPanel";
import { SharePanel } from "./panels/SharePanel";
import type {
  BuilderTheme,
  BuilderWedding,
  UpdateContent,
  UpdateSettings,
  WeddingSettings,
} from "./types";
import { UploadContext, type UploadedMedia, type UploadMedia } from "./upload-context";

interface BuilderWorkspaceProps {
  /** Null in demo mode: everything works except saving. */
  wedding: BuilderWedding | null;
  themes: BuilderTheme[];
  initialThemeCode: string;
  initialContent: WeddingContent;
  initialSettings: WeddingSettings;
  /** The stored content could not be read, so the defaults are shown instead. */
  contentWasReset?: boolean;
}

interface Draft {
  themeCode: string;
  content: WeddingContent;
  settings: WeddingSettings;
}

type EditorTab = "design" | "layout" | "content" | "settings";

const EDITOR_TABS: Array<{ id: EditorTab; label: string }> = [
  { id: "content", label: "Nội dung" },
  { id: "design", label: "Thiết kế" },
  { id: "layout", label: "Bố cục" },
  { id: "settings", label: "Cài đặt" },
];

const TIME_FORMAT = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" });

/** Only the parts that changed, so a save never rewrites fields the user did not touch. */
function buildPatch(latest: Draft, saved: Draft, themes: BuilderTheme[]) {
  const settings = Object.fromEntries(
    (Object.keys(latest.settings) as Array<keyof WeddingSettings>)
      .filter((key) => latest.settings[key] !== saved.settings[key])
      .map((key) => [key, latest.settings[key]]),
  );
  return {
    ...settings,
    ...(latest.content !== saved.content ? { contentJson: latest.content } : {}),
    ...(latest.themeCode !== saved.themeCode
      ? { themeId: themes.find((theme) => theme.code === latest.themeCode)?.id }
      : {}),
  };
}

function SaveStatus({ autoSave, hasNames }: { autoSave: AutoSaveState; hasNames: boolean }) {
  const { error, isSaving, isDirty, savedAt } = autoSave;
  let message = savedAt ? `Đã lưu lúc ${TIME_FORMAT.format(savedAt)}` : "Đã lưu";
  if (isSaving) message = "Đang lưu...";
  else if (error) message = `Lỗi lưu: ${error}`;
  else if (isDirty) message = hasNames ? "Chưa lưu" : "Chưa lưu: cần nhập đủ tên hai bạn";

  return (
    <span
      role="status"
      className={cn("text-xs", error || !hasNames ? "text-red-700" : "text-ink-3")}
    >
      {message}
    </span>
  );
}

export function BuilderWorkspace({
  wedding,
  themes,
  initialThemeCode,
  initialContent,
  initialSettings,
  contentWasReset = false,
}: BuilderWorkspaceProps) {
  const router = useRouter();
  const [draft, setDraft] = React.useState<Draft>({
    themeCode: initialThemeCode,
    content: initialContent,
    settings: initialSettings,
  });
  const [slug, setSlug] = React.useState(wedding?.slug ?? null);
  const [tab, setTab] = React.useState<EditorTab>("content");
  const [mobilePane, setMobilePane] = React.useState<"edit" | "preview">("edit");
  const [viewport, setViewport] = React.useState<"mobile" | "desktop">("mobile");
  const [openingRun, setOpeningRun] = React.useState(0);

  const { themeCode, content, settings } = draft;
  const previewContent = React.useDeferredValue(content);
  const theme = themes.find((item) => item.code === themeCode) ?? themes[0]!;
  const hasNames = Boolean(
    content.heroData.groomName.trim() && content.heroData.brideName.trim(),
  );
  const packageTier = wedding?.packageTier ?? "FREE";
  const weddingId = wedding?.id ?? null;
  const checkoutLabel = wedding && getCheckoutLabel(wedding);

  const autoSave = useAutoSave({
    value: draft,
    enabled: weddingId !== null && hasNames,
    save: async (latest, saved) => {
      await patchWedding(buildPatch(latest, saved, themes));
    },
  });
  const { saveNow } = autoSave;
  const hasUnsavedWork = weddingId !== null && (autoSave.isDirty || autoSave.isSaving);

  React.useEffect(() => {
    if (!hasUnsavedWork) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [hasUnsavedWork]);

  const isDemo = wedding === null;
  React.useEffect(() => {
    if (!isDemo) return;
    // Only the browser knows the names and the mix made in the catalog, so they cannot come with the page
    const couple = coupleDraft.read();
    const names = formatCouple(couple) ? couple : null;
    const design = getChoicesFor(designDraft.read(), initialThemeCode);
    if (!names && !design) return;
    setDraft((prev) => ({
      ...prev,
      content: { ...prev.content, ...design, heroData: { ...prev.content.heroData, ...names } },
      settings: names
        ? { ...prev.settings, ogTitle: defaultOgTitle(names.groomName, names.brideName) }
        : prev.settings,
    }));
  }, [isDemo, initialThemeCode]);

  /** From trying out to the real thing: the names and the look come along. */
  function keepDemoWork() {
    const { groomName, brideName } = content.heroData;
    const { heroData: sample } = initialContent;
    if (groomName !== sample.groomName || brideName !== sample.brideName) {
      coupleDraft.write({ groomName, brideName });
    }
    const { colorPalette, fonts, openingStyle } = theme.defaults;
    saveDesignDraft(themeCode, {
      ...(colorPalette && !isSamePalette(content.colorPalette, colorPalette) && { colorPalette: content.colorPalette }),
      ...(fonts && !isSameFonts(content.fonts, fonts) && { fonts: content.fonts }),
      ...(content.openingStyle !== openingStyle && { openingStyle: content.openingStyle }),
    });
  }

  async function patchWedding(patch: object) {
    const updated = await requestApi<{ slug: string }>(`/api/v1/weddings/${weddingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    // Drop the cached page, or the browser's Back button would reopen the old content
    router.refresh();
    return updated;
  }

  const updateContent: UpdateContent = (update) =>
    setDraft((prev) => ({ ...prev, content: update(prev.content) }));

  const updateSettings: UpdateSettings = (patch) =>
    setDraft((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  function changeTheme(nextCode: string) {
    const next = themes.find((item) => item.code === nextCode);
    const defaults = next?.defaults ?? {};
    const previousSong = theme.songUrl;
    // A theme is its palette, fonts, effects and rhythm; what the couple chose to show stays theirs
    setDraft((prev) => ({
      ...prev,
      themeCode: nextCode,
      content: {
        ...prev.content,
        colorPalette: defaults.colorPalette ?? prev.content.colorPalette,
        fonts: defaults.fonts ?? prev.content.fonts,
        openingStyle: defaults.openingStyle ?? prev.content.openingStyle,
        ambientEffect: defaults.ambientEffect ?? prev.content.ambientEffect,
        sectionOrder: defaults.sectionOrder ?? prev.content.sectionOrder,
        // The song follows the theme until the couple picks their own
        musicUrl: prev.content.musicUrl === previousSong && next ? next.songUrl : prev.content.musicUrl,
      },
    }));
  }

  async function saveSlug(nextSlug: string) {
    const updated = await patchWedding({ slug: nextSlug });
    setSlug(updated.slug);
  }

  const upload = React.useCallback<UploadMedia>(
    async (file, { type, includeOg }) => {
      if (!weddingId) {
        // The demo has no storage: show the file straight from the browser
        const url = URL.createObjectURL(file);
        return { originalUrl: url, mobileUrl: url, thumbUrl: url, ogUrl: includeOg ? url : null };
      }
      // Photos just removed from the album free their quota only once that removal is saved
      if (type === "IMAGE") await saveNow();

      const body = new FormData();
      body.set("file", file, "upload");
      body.set("type", type);
      body.set("weddingId", weddingId);
      if (includeOg) body.set("includeOg", "true");
      return requestApi<UploadedMedia>("/api/v1/media/upload", { method: "POST", body });
    },
    [weddingId, saveNow],
  );

  const [confirmDialog, ask] = useConfirm();

  /** Saves pending edits before following a link of the header. */
  async function handleLeave(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!hasUnsavedWork) return;
    event.preventDefault();
    const destination = event.currentTarget.pathname;
    const isSaved = await saveNow();
    if (
      isSaved ||
      (await ask({
        title: "Thay đổi chưa lưu được",
        text: "Nếu rời trang bây giờ, những chỉnh sửa gần nhất sẽ mất.",
        confirmLabel: "Vẫn rời trang",
      }))
    ) {
      router.push(destination);
    }
  }

  const panelProps = { content, onChange: updateContent };
  const settingsProps = { settings, onSettingsChange: updateSettings };
  const musicTitle = getMusicTitle(content.musicUrl);

  return (
    <UploadContext.Provider value={upload}>
      {confirmDialog}
      <div className="flex h-[100dvh] flex-col">
        <WeddingBackdrop mood="calm" />
        <header className="bar z-40 m-2 mb-0 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[1.75rem] px-3 py-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Button variant="ghost" size="sm" asChild>
              <Link href={wedding ? "/dashboard" : "/"} onClick={handleLeave}>
                <ArrowLeft className="h-4 w-4" /> {wedding ? "Thiệp của tôi" : "Trang chủ"}
              </Link>
            </Button>
            {wedding ? (
              <>
                <Badge variant={WEDDING_STATUS_BADGES[wedding.status].variant}>
                  {WEDDING_STATUS_BADGES[wedding.status].label}
                </Badge>
                <SaveStatus autoSave={autoSave} hasNames={hasNames} />
              </>
            ) : (
              <span className="text-sm font-medium text-ink-2">Bản dùng thử</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:justify-end">
            <SegmentedControl
              className="hidden lg:flex"
              value={viewport}
              onChange={setViewport}
              options={[
                { value: "mobile", label: "Điện thoại", icon: Smartphone },
                { value: "desktop", label: "Máy tính", icon: Monitor },
              ]}
            />
            {wedding && (
              <Button size="sm" variant="outline" asChild>
                <Link href={`/dashboard/weddings/${wedding.id}/guests`} onClick={handleLeave}>
                  <Users className="h-3.5 w-3.5" /> <span className="max-sm:sr-only">Khách mời</span>
                </Link>
              </Button>
            )}
            <Button size="sm" variant="outline" asChild>
              <a
                href={slug ? `/${slug}` : `/${getDemoSlug(themeCode)}?g=anh-tuan`}
                target="_blank"
                rel="noreferrer"
              >
                <Eye className="h-3.5 w-3.5" /> <span className="max-sm:sr-only">Xem thiệp</span>
              </a>
            </Button>
            {wedding && checkoutLabel && (
              <Button size="sm" variant="brand" asChild>
                <Link href={`/dashboard/weddings/${wedding.id}/checkout`} onClick={handleLeave}>
                  <Rocket className="h-3.5 w-3.5" /> {checkoutLabel}
                </Link>
              </Button>
            )}
            {wedding ? (
              <Button
                size="sm"
                variant={checkoutLabel ? "outline" : "primary"}
                onClick={() => void saveNow()}
                disabled={!autoSave.isDirty || !hasNames || autoSave.isSaving}
              >
                <Save className="h-3.5 w-3.5" /> <span className="max-sm:sr-only">Lưu ngay</span>
              </Button>
            ) : (
              <Button size="sm" variant="brand" asChild>
                <Link href={getCreateWeddingHref(themeCode)} onClick={keepDemoWork}>
                  Tạo thiệp của bạn
                </Link>
              </Button>
            )}
          </div>
        </header>

        <SegmentedControl
          className="mx-4 mt-3 lg:hidden"
          value={mobilePane}
          onChange={setMobilePane}
          options={[
            { value: "edit", label: "Chỉnh sửa", icon: Pencil },
            { value: "preview", label: "Xem trước", icon: Smartphone },
          ]}
        />

        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[416px_1fr]">
          <aside
            className={cn(
              "min-h-0 flex-col overflow-hidden bg-white max-lg:mt-3 max-lg:rounded-t-[1.75rem] lg:mt-3 lg:mb-4 lg:ml-4 lg:flex lg:rounded-[1.75rem]",
              mobilePane === "edit" ? "flex" : "hidden",
            )}
          >
            <div role="tablist" className="m-3 flex rounded-2xl bg-mist p-1">
              {EDITOR_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`builder-tab-${item.id}`}
                  aria-selected={tab === item.id}
                  aria-controls="builder-panel"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "h-10 flex-1 rounded-xl text-sm transition-colors focus-visible:outline-2 focus-visible:outline-brand",
                    tab === item.id ? "bg-white font-medium text-ink shadow-card" : "text-ink-3 hover:text-ink",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div
              role="tabpanel"
              id="builder-panel"
              aria-labelledby={`builder-tab-${tab}`}
              className="min-h-0 flex-1 overflow-y-auto px-3 pb-6"
            >
              {contentWasReset && (
                <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                  Không đọc được nội dung đã lưu nên đang hiển thị nội dung mặc định. Nếu bạn chỉnh
                  sửa, nội dung cũ sẽ bị thay thế.
                </p>
              )}

              {tab === "content" && (
                <div>
                  <PanelSection group="builder-content" title="Ảnh bìa & Cặp đôi" defaultOpen>
                    <HeroPanel {...panelProps} {...settingsProps} />
                  </PanelSection>
                  <PanelSection
                    group="builder-content"
                    title="Thông tin 2 lễ"
                    summary={`${content.events.length} lễ`}
                  >
                    <EventsPanel {...panelProps} />
                  </PanelSection>
                  <PanelSection group="builder-content" title="Ba mẹ hai bên">
                    <FamiliesPanel {...panelProps} />
                  </PanelSection>
                  <PanelSection
                    group="builder-content"
                    title="Trang phục khách mời"
                    summary={content.dressCode ? `${content.dressCode.colors.length} màu` : "Chưa có"}
                  >
                    <DressCodePanel {...panelProps} />
                  </PanelSection>
                  <PanelSection
                    group="builder-content"
                    title="Chuyện tình yêu"
                    summary={`${content.loveStory.length} mốc`}
                  >
                    <LoveStoryPanel {...panelProps} />
                  </PanelSection>
                  <PanelSection
                    group="builder-content"
                    title="Album ảnh cưới"
                    summary={`${content.gallery.length}/${getImageQuota(packageTier)} ảnh`}
                  >
                    <GalleryPanel {...panelProps} packageTier={packageTier} />
                  </PanelSection>
                  <PanelSection group="builder-content" title="Nhạc nền" summary={musicTitle}>
                    <MusicPanel {...panelProps} />
                  </PanelSection>
                  <PanelSection
                    group="builder-content"
                    title="Mừng cưới VietQR"
                    summary={`${content.vietQrData.length} tài khoản`}
                  >
                    <GiftPanel {...panelProps} />
                  </PanelSection>
                  <PanelSection group="builder-content" title="Thẻ chia sẻ">
                    <SharePanel
                      {...settingsProps}
                      groomName={content.heroData.groomName}
                      brideName={content.heroData.brideName}
                      slug={slug ?? "ten-hai-ban"}
                    />
                  </PanelSection>
                </div>
              )}
              {tab === "design" && (
                <DesignPanel
                  {...panelProps}
                  themes={themes}
                  theme={theme}
                  isThemeLocked={(tier) => wedding !== null && isThemeLocked(wedding, tier)}
                  upgradeHref={wedding && checkoutLabel ? `/dashboard/weddings/${wedding.id}/checkout` : null}
                  onUpgradeClick={handleLeave}
                  onThemeChange={changeTheme}
                  onShowPreview={() => setMobilePane("preview")}
                  onPreviewOpening={() => setOpeningRun((run) => run + 1)}
                />
              )}
              {tab === "layout" && <LayoutPanel {...panelProps} />}
              {tab === "settings" && (
                <SettingsPanel
                  {...panelProps}
                  {...settingsProps}
                  slug={slug}
                  onSaveSlug={saveSlug}
                />
              )}
            </div>
          </aside>

          <main
            className={cn(
              "min-h-0 items-center justify-center p-3 lg:flex lg:p-6",
              mobilePane === "preview" ? "flex" : "hidden",
            )}
          >
            <LivePreview
              content={previewContent}
              themeCode={themeCode}
              viewport={viewport}
              openingRun={openingRun}
            />
          </main>
        </div>
      </div>
    </UploadContext.Provider>
  );
}

function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; icon: typeof Eye }>;
  className?: string;
}) {
  return (
    <div className={cn("flex rounded-full bg-fill p-1", className)}>
      {options.map(({ value: option, label, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full min-h-8 px-3.5 py-1.5 text-[0.8125rem] max-lg:min-h-10 font-medium whitespace-nowrap transition-colors",
            option === value ? "bg-white text-ink shadow-card" : "text-ink-3 hover:text-ink",
          )}
        >
          <Icon className="h-3.5 w-3.5" /> {label}
        </button>
      ))}
    </div>
  );
}
