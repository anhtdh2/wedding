"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Lock, X } from "lucide-react";
import { THEME_FAMILIES } from "@happywed/themes/families";
import { Button, cn } from "@happywed/ui";
import { ModalDialog } from "@/components/shared/ModalDialog";
import {
  ColorDots,
  FAMILY_OPTIONS,
  FilterSelect,
  ThemeSearchField,
} from "@/components/themes/theme-filter-controls";
import { PACKAGE_NAMES } from "@/lib/package-tiers";
import { getShortThemeName, getThemePhoneImage } from "@/lib/theme-copy";
import { searchThemes } from "@/lib/theme-search";
import type { BuilderTheme } from "./types";

interface ThemePickerProps {
  themes: BuilderTheme[];
  currentCode: string;
  isThemeLocked: (tier: string) => boolean;
  /** Where to buy the higher package; null when there is nothing to buy. */
  upgradeHref: string | null;
  onUpgradeClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onPick: (code: string) => void;
  /** On a phone the invitation is behind the editor: this brings it to the front. */
  onShowPreview: () => void;
  onClose: () => void;
}

/**
 * Every theme as a picture. On a computer it covers only the editing column, so each tap shows on the
 * invitation beside it.
 */
export function ThemePicker({
  themes,
  currentCode,
  isThemeLocked,
  upgradeHref,
  onUpgradeClick,
  onPick,
  onShowPreview,
  onClose,
}: ThemePickerProps) {
  const titleId = React.useId();
  const currentRef = React.useRef<HTMLButtonElement>(null);
  const [query, setQuery] = React.useState("");
  const [family, setFamily] = React.useState<string | null>(null);
  const [color, setColor] = React.useState<string | null>(null);
  const [locked, setLocked] = React.useState<BuilderTheme | null>(null);

  const found = searchThemes(themes, React.useDeferredValue(query)).filter(
    (theme) => (!family || theme.family === family) && (!color || theme.colorTag === color),
  );

  React.useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <ModalDialog
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-white p-0 text-stone-900 backdrop:bg-stone-950/50 sm:w-[26rem] sm:shadow-2xl lg:w-[400px] lg:backdrop:bg-transparent"
    >
      <div className="flex h-full flex-col">
        <div className="space-y-2 border-b border-stone-200 px-4 pt-2 pb-2.5">
          <div className="flex items-center justify-between">
            <h2 id={titleId} className="text-xl font-light [font-family:var(--font-display-serif)]">
              Đổi mẫu thiệp
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ThemeSearchField value={query} onChange={setQuery} />
          <ColorDots value={color} onChange={setColor} className="justify-between" />
          <div className="flex items-center justify-between gap-3">
            <FilterSelect
              label="Dòng bố cục"
              allLabel="Mọi dòng"
              value={family}
              options={FAMILY_OPTIONS}
              onChange={setFamily}
            />
            <p aria-live="polite" className="shrink-0 text-xs text-stone-600">
              {found.length} / {themes.length} mẫu
            </p>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {found.length === 0 && (
            <p className="py-10 text-center text-sm text-stone-600">
              Chưa có mẫu nào khớp. Bạn thử bỏ bớt một lựa chọn nhé.
            </p>
          )}
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5">
            {found.map((theme) => {
              const isCurrent = theme.code === currentCode;
              const isLocked = !isCurrent && isThemeLocked(theme.tier);
              return (
                <li key={theme.code}>
                  <button
                    ref={isCurrent ? currentRef : undefined}
                    type="button"
                    aria-pressed={isCurrent}
                    onClick={() => {
                      setLocked(isLocked ? theme : null);
                      if (!isLocked && !isCurrent) onPick(theme.code);
                    }}
                    className="group block w-full rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
                  >
                    <span
                      className={cn(
                        "relative block overflow-hidden rounded-2xl bg-stone-100 ring-1",
                        isCurrent ? "ring-2 ring-[#A3192B] ring-offset-2" : "ring-stone-900/10 group-hover:ring-stone-500",
                      )}
                    >
                      <img
                        src={getThemePhoneImage(theme.code)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={cn("aspect-[3/4] w-full object-cover object-top", isLocked && "opacity-55")}
                      />
                      <span className="absolute right-1.5 bottom-1.5 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] text-stone-800">
                        {isLocked && <Lock className="h-3 w-3" />}
                        {theme.tier === "COUTURE" ? PACKAGE_NAMES.COUTURE : PACKAGE_NAMES.SIGNATURE}
                      </span>
                      {isCurrent && (
                        <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-full bg-[#A3192B] px-2 py-0.5 text-[11px] text-white">
                          <Check className="h-3 w-3" /> Đang dùng
                        </span>
                      )}
                    </span>
                    <span className="mt-2 block text-sm leading-snug font-medium">{getShortThemeName(theme.name)}</span>
                    <span className="block text-xs text-stone-500">{THEME_FAMILIES[theme.family].label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {locked && (
          <div role="status" className="border-t border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Mẫu {getShortThemeName(locked.name)} thuộc gói Couture, còn thiệp của bạn đã xuất bản với gói
            Signature.
            {upgradeHref && (
              <Link
                href={upgradeHref}
                onClick={onUpgradeClick}
                className="ml-1 inline-block py-1 font-medium underline underline-offset-4"
              >
                Nâng cấp lên Couture
              </Link>
            )}
          </div>
        )}
        <div className="border-t border-stone-200 p-3">
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => {
              onShowPreview();
              onClose();
            }}
          >
            <span className="lg:hidden">Xem thiệp với mẫu này</span>
            <span className="max-lg:hidden">Xong</span>
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
