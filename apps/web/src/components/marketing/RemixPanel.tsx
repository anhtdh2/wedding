"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { getFontStyle, type WeddingContent } from "@happywed/themes";
import { THEME_REGISTRY, type ThemeCode } from "@happywed/themes/registry";
import { cn } from "@happywed/ui";
import { SAMPLE_COUPLE } from "@/lib/couple-draft";
import type { DesignChoices } from "@/lib/design-choices";
import {
  CLASSIC_PALETTES,
  FONT_PAIRINGS,
  isSameFonts,
  isSamePalette,
  NGU_HANH_PALETTES,
  OPENING_STYLES,
} from "@/lib/design-presets";

type Tab = "palette" | "fonts" | "opening";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "palette", label: "Màu" },
  { id: "fonts", label: "Kiểu chữ" },
  { id: "opening", label: "Kiểu mở" },
];

/** On a phone one strip to swipe, on a computer a list. */
const STRIP =
  "flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:grid md:overflow-visible md:px-0";

function Choice({ isOn, className, ...props }: React.ComponentProps<"button"> & { isOn: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      className={cn(
        "shrink-0 rounded-xl border bg-white px-3 py-2 text-left text-sm text-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900",
        isOn ? "border-stone-900 ring-1 ring-stone-900" : "border-stone-200 hover:border-stone-500",
        className,
      )}
      {...props}
    />
  );
}

/** Three swatches that already look like the invitation: its paper, its button, its accent. */
function PaletteStripe({ palette }: { palette: WeddingContent["colorPalette"] }) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: palette.bg }}
      className="flex h-9 items-center justify-center gap-1.5 rounded-lg ring-1 ring-stone-900/10"
    >
      {[palette.primary, palette.accent, palette.text].map((color, index) => (
        <span key={index} style={{ backgroundColor: color }} className="h-3.5 w-3.5 rounded-full" />
      ))}
    </span>
  );
}

interface RemixPanelProps {
  themeCode: ThemeCode;
  choices: DesignChoices;
  onChange: (choices: DesignChoices) => void;
  /** Names typed by the couple; the font samples are written with them. */
  groomName: string;
  brideName: string;
  onReplay: () => void;
}

/** Colors, lettering and opening of the previewed theme, each one tap away. */
export default function RemixPanel({
  themeCode,
  choices,
  onChange,
  groomName,
  brideName,
  onReplay,
}: RemixPanelProps) {
  // On a phone the invitation keeps the screen until a tab is opened
  const [tab, setTab] = React.useState<Tab | null>(null);
  const defaults = THEME_REGISTRY[themeCode].defaultConfig;
  const palette = choices.colorPalette ?? defaults.colorPalette;
  const fonts = choices.fonts ?? defaults.fonts;
  const openingStyle = choices.openingStyle ?? defaults.openingStyle;
  const isChanged = Object.keys(choices).length > 0;

  /** Choosing the theme's own value again is the same as not having changed it. */
  function choose<Key extends keyof DesignChoices>(key: Key, value: DesignChoices[Key], isDefault: boolean) {
    const next = { ...choices, [key]: value };
    if (isDefault) delete next[key];
    onChange(next);
  }

  const palettes = [
    { id: "THEME", name: "Màu của mẫu", palette: defaults.colorPalette },
    ...CLASSIC_PALETTES,
    ...NGU_HANH_PALETTES,
  ];
  const hasOwnFonts = !FONT_PAIRINGS.some((pair) => isSameFonts(pair.fonts, defaults.fonts));
  const pairings = hasOwnFonts
    ? [{ fonts: defaults.fonts, name: "Kiểu chữ của mẫu" }, ...FONT_PAIRINGS]
    : FONT_PAIRINGS;

  const sectionClass = (id: Tab) => cn("md:block", tab === id ? "block" : "hidden");
  const headingClass = "mb-2 hidden text-sm font-medium text-stone-900 md:block";

  return (
    <div className="space-y-2 md:space-y-6">
      <div className="flex items-center gap-1 px-3 md:hidden">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-expanded={tab === id}
            onClick={() => setTab(tab === id ? null : id)}
            className={cn(
              "h-10 rounded-full px-3 text-sm whitespace-nowrap",
              tab === id ? "bg-stone-900 text-white" : "text-stone-700",
            )}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={onReplay}
          disabled={openingStyle === "NONE"}
          className="ml-auto flex h-10 items-center gap-1.5 px-2 text-sm whitespace-nowrap text-stone-700 disabled:text-stone-400"
        >
          <Play className="h-3.5 w-3.5" /> Mở lại
        </button>
      </div>

      <section aria-label="Màu" className={sectionClass("palette")}>
        <h3 className={headingClass}>Màu</h3>
        <div className={cn(STRIP, "md:grid-cols-3")}>
          {palettes.map((preset) => (
            <Choice
              key={preset.id}
              isOn={isSamePalette(preset.palette, palette)}
              onClick={() => choose("colorPalette", preset.palette, preset.id === "THEME")}
              className="w-28 p-1.5 md:w-auto"
            >
              <PaletteStripe palette={preset.palette} />
              <span className="mt-1.5 block px-0.5 text-xs leading-snug">{preset.name}</span>
            </Choice>
          ))}
        </div>
      </section>

      <section aria-label="Kiểu chữ" className={sectionClass("fonts")}>
        <h3 className={headingClass}>Kiểu chữ</h3>
        <div className={STRIP}>
          {pairings.map((pair) => (
            <Choice
              key={`${pair.fonts.display}-${pair.fonts.body}`}
              isOn={isSameFonts(pair.fonts, fonts)}
              onClick={() => choose("fonts", pair.fonts, isSameFonts(pair.fonts, defaults.fonts))}
              className="max-w-64 md:max-w-none"
            >
              <span
                style={getFontStyle(pair.fonts.display)}
                className="block overflow-hidden px-1 text-xl leading-normal text-ellipsis whitespace-nowrap"
              >
                {groomName.trim() || SAMPLE_COUPLE.groomName} &amp; {brideName.trim() || SAMPLE_COUPLE.brideName}
              </span>
              <span style={getFontStyle(pair.fonts.body)} className="block text-xs text-stone-600">
                {pair.name}
              </span>
            </Choice>
          ))}
        </div>
      </section>

      <section aria-label="Kiểu mở" className={sectionClass("opening")}>
        <h3 className={headingClass}>Kiểu mở thiệp</h3>
        <div className={cn(STRIP, "md:grid-cols-3")}>
          {OPENING_STYLES.map((style) => (
            <Choice
              key={style.value}
              isOn={style.value === openingStyle}
              onClick={() => {
                choose("openingStyle", style.value, style.value === defaults.openingStyle);
                onReplay();
              }}
              className="min-h-11 whitespace-nowrap md:px-1 md:text-center"
            >
              {style.label}
            </Choice>
          ))}
        </div>
        <button
          type="button"
          onClick={onReplay}
          disabled={openingStyle === "NONE"}
          className="mt-3 hidden items-center gap-2 py-1.5 text-sm font-medium underline-offset-4 hover:underline disabled:text-stone-400 disabled:no-underline md:flex"
        >
          <Play className="h-4 w-4" /> Xem lại lúc mở thiệp
        </button>
      </section>

      {isChanged && (
        <button
          type="button"
          onClick={() => onChange({})}
          className={cn(
            "px-4 py-1.5 text-sm text-stone-600 underline underline-offset-4 hover:text-stone-900 md:block md:px-0",
            tab === null && "hidden",
          )}
        >
          Trả về như mẫu ban đầu
        </button>
      )}
    </div>
  );
}
