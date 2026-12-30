"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Maximize2, Smartphone, X } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import { ModalDialog } from "@/components/shared/ModalDialog";
import type { CatalogTheme } from "@/lib/catalog";
import { coupleDraft } from "@/lib/couple-draft";
import type { DesignChoices } from "@/lib/design-choices";
import { saveDesignDraft } from "@/lib/design-draft";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { getCreateWeddingHref, getShortThemeName } from "@/lib/theme-copy";
import { FavouriteButton } from "./FavouriteButton";

const LiveInvitation = dynamic(() => import("./LiveInvitation"), {
  ssr: false,
  loading: () => (
    <p className="absolute inset-0 flex items-center justify-center text-sm text-stone-500">
      Đang mở thiệp...
    </p>
  ),
});

const RemixPanel = dynamic(() => import("./RemixPanel"), { ssr: false });

const NO_CHOICES: DesignChoices = {};

function RoundButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stone-300 text-stone-700 hover:bg-stone-100 disabled:opacity-35 disabled:hover:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

/** Arrow keys belong to a field being typed in, and to a photo opened inside the invitation. */
function isBusyWithArrows(event: React.KeyboardEvent<HTMLElement>): boolean {
  const target = event.target as HTMLElement;
  return (
    target.matches("input, textarea, select") ||
    event.currentTarget.querySelector('[aria-modal="true"]') !== null
  );
}

interface QuickPreviewProps {
  theme: CatalogTheme;
  /** The list the couple is looking at; the arrows walk through it. */
  themes: CatalogTheme[];
  onThemeChange: (theme: CatalogTheme) => void;
  onClose: () => void;
}

/** The working invitation of a theme over the current page, ready to be recolored and leafed through. */
export function QuickPreview({ theme, themes, onThemeChange, onClose }: QuickPreviewProps) {
  const titleId = React.useId();
  const { groomName, brideName } = coupleDraft.useValue();
  const [mixes, setMixes] = React.useState<Partial<Record<string, DesignChoices>>>({});
  const [run, setRun] = React.useState({ count: 0, showOpening: true });
  const [isWide, setIsWide] = React.useState(false);

  const choices = mixes[theme.code] ?? NO_CHOICES;
  const position = themes.findIndex((item) => item.code === theme.code);
  const name = getShortThemeName(theme.name);

  function goTo(index: number) {
    const next = themes[index];
    if (!next) return;
    // Leafing through is about comparing pages: only the first one starts closed
    setRun((prev) => ({ count: prev.count + 1, showOpening: false }));
    onThemeChange(next);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || isBusyWithArrows(event)) return;
    event.preventDefault();
    goTo(position + step);
  }

  const keepDesign = () => saveDesignDraft(theme.code, choices);

  return (
    <ModalDialog
      onClose={onClose}
      onKeyDown={handleKeyDown}
      aria-labelledby={titleId}
      className="m-auto h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-white p-0 text-stone-900 backdrop:bg-stone-950/70 md:h-[min(56rem,calc(100dvh-2rem))] md:w-fit md:rounded-3xl"
    >
      <div className="flex h-full flex-col md:flex-row">
        <div
          className={cn(
            "relative min-h-0 flex-1 bg-stone-100 md:h-full md:flex-none",
            isWide
              ? "md:w-[min(64rem,calc(100vw-25rem))]"
              : "md:aspect-[390/800] md:max-w-[calc(100vw-25rem)]",
          )}
        >
          <LiveInvitation
            key={`${theme.code}-${run.count}-${isWide}`}
            themeCode={theme.code}
            groomName={groomName}
            brideName={brideName}
            guestName="Cô Hạnh và gia đình"
            design={choices}
            isWide={isWide}
            showOpening={run.showOpening}
          />
        </div>

        <div className="flex shrink-0 flex-col border-t border-stone-200 md:h-full md:w-[23rem] md:border-t-0">
          <div className="flex items-center gap-2 px-3 pt-2.5 md:px-6 md:pt-5">
            <RoundButton
              aria-label="Mẫu trước"
              title="Mẫu trước (phím ←)"
              disabled={position <= 0}
              onClick={() => goTo(position - 1)}
            >
              <ChevronLeft className="h-5 w-5" />
            </RoundButton>
            <div className="min-w-0 flex-1 text-center md:flex-none md:px-1">
              <p className="truncate text-lg leading-tight [font-family:var(--font-display-serif)] md:hidden">
                {name}
              </p>
              <p aria-live="polite" className="text-xs text-stone-600 tabular-nums md:text-sm">
                {position + 1} / {themes.length}
                <span className="md:hidden"> · {getThemeTierLabel(theme.tier)}</span>
              </p>
            </div>
            <RoundButton
              aria-label="Mẫu sau"
              title="Mẫu sau (phím →)"
              disabled={position === themes.length - 1}
              onClick={() => goTo(position + 1)}
            >
              <ChevronRight className="h-5 w-5" />
            </RoundButton>
            <RoundButton aria-label="Đóng" onClick={onClose} className="md:ml-auto">
              <X className="h-5 w-5" />
            </RoundButton>
          </div>

          <div className="min-h-0 pt-1.5 md:flex-1 md:overflow-y-auto md:px-6 md:pt-5 md:pb-6">
            <div className="hidden md:mb-6 md:block">
              <div className="flex items-start gap-2">
                <h2
                  id={titleId}
                  className="flex-1 text-3xl leading-tight font-light [font-family:var(--font-display-serif)]"
                >
                  {name}
                </h2>
                <FavouriteButton code={theme.code} name={name} />
              </div>
              <p className="mt-1 text-sm text-stone-600">{getThemeTierLabel(theme.tier)}</p>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{theme.blurb}</p>
              <div role="group" aria-label="Khung xem" className="mt-4 hidden gap-2 lg:flex">
                {[
                  { isWideView: false, label: "Điện thoại", Icon: Smartphone },
                  { isWideView: true, label: "Mở rộng", Icon: Maximize2 },
                ].map(({ isWideView, label, Icon }) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={isWide === isWideView}
                    onClick={() => {
                      setRun((prev) => ({ ...prev, showOpening: false }));
                      setIsWide(isWideView);
                    }}
                    className={cn(
                      "flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs",
                      isWide === isWideView
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-300 text-stone-700 hover:border-stone-900",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                ))}
              </div>
            </div>
            <RemixPanel
              themeCode={theme.code}
              choices={choices}
              onChange={(next) => setMixes((prev) => ({ ...prev, [theme.code]: next }))}
              groomName={groomName}
              brideName={brideName}
              onReplay={() => setRun((prev) => ({ count: prev.count + 1, showOpening: true }))}
            />
          </div>

          <div className="flex items-center gap-2 px-3 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:flex-col md:items-stretch md:gap-1.5 md:border-t md:border-stone-200 md:px-6 md:pt-4 md:pb-4">
            <Button asChild size="lg" className="flex-1 md:flex-none">
              <Link href={getCreateWeddingHref(theme.code)} onClick={keepDesign}>
                Làm thiệp này
              </Link>
            </Button>
            <Link
              href={`/builder/demo?theme=${theme.code}`}
              onClick={keepDesign}
              className="hidden py-2 text-center text-sm underline underline-offset-4 md:block"
            >
              Sửa thử, chưa cần tài khoản
            </Link>
            <FavouriteButton code={theme.code} name={name} className="md:hidden" />
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
