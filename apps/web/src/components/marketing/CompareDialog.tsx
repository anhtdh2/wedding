"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { X } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import { ModalDialog } from "@/components/shared/ModalDialog";
import type { CatalogTheme } from "@/lib/catalog";
import { coupleDraft } from "@/lib/couple-draft";
import { saveDesignDraft } from "@/lib/design-draft";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { getCreateWeddingHref, getShortThemeName } from "@/lib/theme-copy";

const LiveInvitation = dynamic(() => import("./LiveInvitation"), { ssr: false });

/** Two or three working invitations side by side; one at a time behind tabs on a phone. */
export function CompareDialog({
  themes,
  onRemove,
  onClose,
}: {
  themes: CatalogTheme[];
  onRemove: (code: string) => void;
  onClose: () => void;
}) {
  const titleId = React.useId();
  const { groomName, brideName } = coupleDraft.useValue();
  const [activeCode, setActiveCode] = React.useState(themes[0]?.code);
  // The theme on show may just have been taken away
  const active = themes.find((theme) => theme.code === activeCode) ?? themes[0];

  return (
    <ModalDialog
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-[#FAF8F5] p-0 text-stone-900 backdrop:bg-stone-950/70 md:h-[min(58rem,calc(100dvh-2rem))] md:w-[min(78rem,calc(100vw-2rem))] md:rounded-3xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 py-2.5 pr-3 pl-5 md:py-4 md:pr-5 md:pl-8">
          <h2 id={titleId} className="text-2xl font-light lining-nums [font-family:var(--font-display-serif)] md:text-3xl">
            So sánh {themes.length} mẫu
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 text-stone-700 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div role="group" aria-label="Chọn mẫu để xem" className="flex gap-2 px-4 pb-3 md:hidden">
          {themes.map((theme) => (
            <button
              key={theme.code}
              type="button"
              aria-pressed={theme === active}
              onClick={() => setActiveCode(theme.code)}
              className={cn(
                "h-11 min-w-0 flex-1 truncate rounded-full border px-3 text-sm",
                theme === active ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 text-stone-700",
              )}
            >
              {getShortThemeName(theme.name)}
            </button>
          ))}
        </div>

        <div className="flex min-h-0 flex-1 justify-center gap-7 md:px-8 md:pb-6">
          {themes.map((theme) => {
            const name = getShortThemeName(theme.name);
            return (
              <article
                key={theme.code}
                className={cn(
                  "min-h-0 min-w-0 flex-1 flex-col md:flex md:max-w-[23rem]",
                  theme === active ? "flex" : "hidden",
                )}
              >
                {/* On a phone only the chosen one is on screen, and only that one is drawn */}
                <div className="relative min-h-0 flex-1 overflow-hidden bg-stone-200 md:rounded-[2rem] md:shadow-[0_24px_50px_-28px_rgb(70_45_25/0.6)] md:ring-1 md:ring-stone-900/10">
                  <LiveInvitation themeCode={theme.code} groomName={groomName} brideName={brideName} />
                </div>
                <div className="flex items-center gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-1 md:pt-4 md:pb-0">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg leading-tight [font-family:var(--font-display-serif)] md:text-xl">
                      {name}
                    </h3>
                    <p className="text-xs text-stone-600">
                      {getThemeTierLabel(theme.tier)}
                      <button
                        type="button"
                        onClick={() => onRemove(theme.code)}
                        aria-label={`Bỏ mẫu ${name} khỏi so sánh`}
                        className="px-3 py-2 underline underline-offset-4"
                      >
                        Bỏ
                      </button>
                    </p>
                  </div>
                  <Button asChild className="shrink-0">
                    <Link
                      href={getCreateWeddingHref(theme.code)}
                      onClick={() => saveDesignDraft(theme.code, {})}
                    >
                      Chọn mẫu này
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </ModalDialog>
  );
}
