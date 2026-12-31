"use client";

import * as React from "react";
import { LayoutGrid, Play } from "lucide-react";
import { getFontStyle, type WeddingContent } from "@happywed/themes";
import { THEME_FAMILIES } from "@happywed/themes/families";
import { Button } from "@happywed/ui";
import {
  AMBIENT_EFFECTS,
  CLASSIC_PALETTES,
  FONT_PAIRINGS,
  isSameFonts,
  isSamePalette,
  NGU_HANH_PALETTES,
  OPENING_STYLES,
  type PalettePreset,
} from "@/lib/design-presets";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { getShortThemeName, getThemePhoneImage } from "@/lib/theme-copy";
import { ChoiceTile, PanelHeading } from "../fields";
import { ThemePicker } from "../ThemePicker";
import type { BuilderTheme, ContentPanelProps } from "../types";

const SWATCH_KEYS = ["bg", "primary", "accent", "text"] as const satisfies ReadonlyArray<
  keyof WeddingContent["colorPalette"]
>;

interface DesignPanelProps extends ContentPanelProps {
  themes: BuilderTheme[];
  theme: BuilderTheme;
  /** Whether a theme of this tier needs a higher package first. */
  isThemeLocked: (tier: string) => boolean;
  /** Where to buy the package a locked theme needs; null when there is nothing to buy. */
  upgradeHref: string | null;
  onUpgradeClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onThemeChange: (code: string) => void;
  onShowPreview: () => void;
  onPreviewOpening: () => void;
}

export function DesignPanel({
  content,
  onChange,
  themes,
  theme,
  isThemeLocked,
  upgradeHref,
  onUpgradeClick,
  onThemeChange,
  onShowPreview,
  onPreviewOpening,
}: DesignPanelProps) {
  const [isPicking, setIsPicking] = React.useState(false);

  const offered: PalettePreset[] = [
    ...(theme.defaults.colorPalette
      ? [{ id: "THEME", name: "Mặc định của mẫu", palette: theme.defaults.colorPalette }]
      : []),
    ...CLASSIC_PALETTES,
    ...NGU_HANH_PALETTES,
  ];
  // Colors saved before a theme was retouched match none of the tiles; they keep their own
  const palettes = offered.some(({ palette }) => isSamePalette(palette, content.colorPalette))
    ? offered
    : [{ id: "CURRENT", name: "Màu đang dùng", palette: content.colorPalette }, ...offered];

  const isCurrent = ({ fonts }: { fonts: WeddingContent["fonts"] }) => isSameFonts(content.fonts, fonts);
  // An older invitation may wear a pair that is no longer offered; it keeps its own tile
  const fontPairings = FONT_PAIRINGS.some(isCurrent)
    ? FONT_PAIRINGS
    : [
        {
          fonts: content.fonts,
          name: "Phông đang dùng",
          note: `${content.fonts.display} và ${content.fonts.body}`,
        },
        ...FONT_PAIRINGS,
      ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <PanelHeading>Mẫu thiệp</PanelHeading>
        <div className="flex gap-3.5 rounded-2xl border border-line p-3">
          <img
            src={getThemePhoneImage(theme.code)}
            alt=""
            className="aspect-[3/4] w-22 shrink-0 rounded-xl object-cover object-top ring-1 ring-ink/10"
          />
          <div className="flex min-w-0 flex-col items-start">
            <p className="text-xl leading-tight headline">
              {getShortThemeName(theme.name)}
            </p>
            <p className="mt-1 text-xs text-ink-2">
              {THEME_FAMILIES[theme.family].label} · {getThemeTierLabel(theme.tier)}
            </p>
            <Button size="sm" className="mt-auto h-10 px-4" onClick={() => setIsPicking(true)}>
              <LayoutGrid className="h-3.5 w-3.5" /> Đổi mẫu ({themes.length} mẫu)
            </Button>
          </div>
        </div>
        <p className="text-xs text-ink-3">
          {themes.some((entry) => isThemeLocked(entry.tier))
            ? "Thiệp đã xuất bản với gói Signature. Nâng cấp lên Couture để dùng mẫu Couture."
            : "Bạn được dùng thử mọi mẫu ở bản nháp. Gói tương ứng chỉ cần khi xuất bản."}
        </p>
        {isPicking && (
          <ThemePicker
            themes={themes}
            currentCode={theme.code}
            isThemeLocked={isThemeLocked}
            upgradeHref={upgradeHref}
            onUpgradeClick={onUpgradeClick}
            onPick={onThemeChange}
            onShowPreview={onShowPreview}
            onClose={() => setIsPicking(false)}
          />
        )}
      </div>

      <div className="space-y-2">
        <PanelHeading>Bảng màu</PanelHeading>
        <div className="grid grid-cols-2 gap-2">
          {palettes.map((preset) => (
            <ChoiceTile
              key={preset.id}
              selected={isSamePalette(content.colorPalette, preset.palette)}
              onClick={() => onChange((prev) => ({ ...prev, colorPalette: preset.palette }))}
            >
              <span className="flex gap-1">
                {SWATCH_KEYS.map((key) => (
                  <span
                    key={key}
                    style={{ backgroundColor: preset.palette[key] }}
                    className="h-5 w-5 rounded-full border border-line-strong"
                  />
                ))}
              </span>
              <span className="mt-1.5 block text-xs text-ink-2">{preset.name}</span>
            </ChoiceTile>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <PanelHeading>Cặp phông chữ</PanelHeading>
        <div className="grid gap-2">
          {fontPairings.map(({ fonts, name, note }) => (
            <ChoiceTile
              key={`${fonts.display}-${fonts.body}`}
              selected={isSameFonts(content.fonts, fonts)}
              onClick={() => onChange((prev) => ({ ...prev, fonts }))}
            >
              <span
                style={getFontStyle(fonts.display)}
                className="block overflow-hidden px-1 py-1 text-2xl leading-normal text-ellipsis whitespace-nowrap"
              >
                {content.heroData.groomName} &amp; {content.heroData.brideName}
              </span>
              <span className="mt-0.5 block text-sm font-medium text-ink">{name}</span>
              {/* Pairs that share a display font differ in this line */}
              <span style={getFontStyle(fonts.body)} className="block text-xs text-ink-3">
                {note}
              </span>
            </ChoiceTile>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <PanelHeading>Hiệu ứng mở thiệp</PanelHeading>
          <Button size="sm" variant="ghost" onClick={onPreviewOpening}>
            <Play className="h-3.5 w-3.5" /> Xem thử
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {OPENING_STYLES.filter(
            // Only some layouts bring a cover of their own; elsewhere it would be a second wax seal
            ({ value }) => value !== "SIGNATURE" || theme.defaults.openingStyle === "SIGNATURE",
          ).map((style) => (
            <ChoiceTile
              key={style.value}
              selected={content.openingStyle === style.value}
              onClick={() => {
                onChange((prev) => ({ ...prev, openingStyle: style.value }));
                onPreviewOpening();
              }}
            >
              {style.label}
            </ChoiceTile>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <PanelHeading>Hiệu ứng trên nền thiệp</PanelHeading>
        <div className="grid grid-cols-2 gap-2">
          {AMBIENT_EFFECTS.map((effect) => (
            <ChoiceTile
              key={effect.value}
              selected={content.ambientEffect === effect.value}
              onClick={() => onChange((prev) => ({ ...prev, ambientEffect: effect.value }))}
            >
              {effect.label}
            </ChoiceTile>
          ))}
        </div>
        <p className="text-xs text-ink-3">
          Tự tắt trên máy yếu hoặc máy đang bật chế độ giảm chuyển động.
        </p>
      </div>
    </div>
  );
}
