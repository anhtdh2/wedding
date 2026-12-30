"use client";

import { Play } from "lucide-react";
import type { WeddingContent } from "@happywed/themes";
import { getThemeFamily, THEME_FAMILIES } from "@happywed/themes/families";
import { Badge, Button } from "@happywed/ui";
import {
  AMBIENT_EFFECTS,
  FONT_PAIRINGS,
  isSamePalette,
  NGU_HANH_PALETTES,
  OPENING_STYLES,
  type PalettePreset,
} from "@/lib/design-presets";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { ChoiceTile, PanelHeading } from "../fields";
import type { BuilderTheme, ContentPanelProps } from "../types";

const FONT_VARIABLES: Record<string, string> = {
  "Cormorant Garamond": "var(--font-cormorant)",
  "Playfair Display": "var(--font-playfair)",
  "Noto Serif Display": "var(--font-noto-display)",
  "Pinyon Script": "var(--font-pinyon)",
  "Great Vibes": "var(--font-great-vibes)",
  "Alex Brush": "var(--font-alex-brush)",
  WindSong: "var(--font-windsong)",
  "Ms Madi": "var(--font-ms-madi)",
  Fraunces: "var(--font-fraunces)",
  Quicksand: "var(--font-quicksand)",
};

/** More than a hundred themes: under the name of their layout they can still be found in a list. */
function groupByFamily(themes: BuilderTheme[]): Array<[label: string, themes: BuilderTheme[]]> {
  return Object.entries(THEME_FAMILIES).flatMap(([family, { label }]) => {
    const entries = themes.filter((theme) => getThemeFamily(theme.code) === family);
    return entries.length > 0 ? [[label, entries] as [string, BuilderTheme[]]] : [];
  });
}

const SWATCH_KEYS = ["bg", "primary", "accent", "text"] as const satisfies ReadonlyArray<
  keyof WeddingContent["colorPalette"]
>;

interface DesignPanelProps extends ContentPanelProps {
  themes: BuilderTheme[];
  theme: BuilderTheme;
  /** Whether a theme of this tier needs a higher package first. */
  isThemeLocked: (tier: string) => boolean;
  onThemeChange: (code: string) => void;
  onPreviewOpening: () => void;
}

export function DesignPanel({
  content,
  onChange,
  themes,
  theme,
  isThemeLocked,
  onThemeChange,
  onPreviewOpening,
}: DesignPanelProps) {
  const palettes: PalettePreset[] = [
    ...(theme.defaults.colorPalette
      ? [{ id: "THEME", name: "Mặc định của mẫu", palette: theme.defaults.colorPalette }]
      : []),
    ...NGU_HANH_PALETTES,
  ];

  const isCurrent = ({ fonts }: { fonts: WeddingContent["fonts"] }) =>
    content.fonts.display === fonts.display && content.fonts.body === fonts.body;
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="builder-theme"
            className="text-xs font-semibold uppercase tracking-wider text-stone-500"
          >
            Mẫu thiệp
          </label>
          <Badge variant={theme.tier === "COUTURE" ? "default" : "accent"}>
            {getThemeTierLabel(theme.tier)}
          </Badge>
        </div>
        <select
          id="builder-theme"
          value={theme.code}
          onChange={(event) => onThemeChange(event.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
        >
          {groupByFamily(themes).map(([label, entries]) => (
            <optgroup key={label} label={label}>
              {entries.map((entry) => (
                <option
                  key={entry.code}
                  value={entry.code}
                  disabled={entry.code !== theme.code && isThemeLocked(entry.tier)}
                >
                  {entry.name}
                  {isThemeLocked(entry.tier) && " (cần gói Couture)"}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <p className="text-xs text-stone-500">
          {themes.some((entry) => isThemeLocked(entry.tier))
            ? "Thiệp đã xuất bản với gói Signature. Nâng cấp lên Couture để dùng mẫu Couture."
            : "Bạn được dùng thử mọi mẫu ở bản nháp. Gói tương ứng chỉ cần khi xuất bản."}
        </p>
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
                    className="h-5 w-5 rounded-full border border-stone-300"
                  />
                ))}
              </span>
              <span className="mt-1.5 block text-xs text-stone-700">{preset.name}</span>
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
              selected={
                content.fonts.display === fonts.display && content.fonts.body === fonts.body
              }
              onClick={() => onChange((prev) => ({ ...prev, fonts }))}
            >
              <span
                style={{ fontFamily: FONT_VARIABLES[fonts.display] }}
                className="block overflow-hidden px-1 py-1 text-xl leading-normal text-ellipsis whitespace-nowrap"
              >
                {content.heroData.groomName} &amp; {content.heroData.brideName}
              </span>
              <span className="mt-0.5 block text-sm font-medium text-stone-800">{name}</span>
              <span className="block text-xs text-stone-500">{note}</span>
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
          {OPENING_STYLES.map((style) => (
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
        <p className="text-xs text-stone-500">
          Tự tắt trên máy yếu hoặc máy đang bật chế độ giảm chuyển động.
        </p>
      </div>
    </div>
  );
}
