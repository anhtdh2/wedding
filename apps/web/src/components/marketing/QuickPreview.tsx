"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@happywed/ui";
import type { CatalogTheme } from "@/lib/catalog";
import { getThemeTierLabel } from "@/lib/package-tiers";
import { getCreateWeddingHref, getShortThemeName, getThemeBlurb } from "@/lib/theme-copy";

const LiveInvitation = dynamic(() => import("./LiveInvitation"), {
  ssr: false,
  loading: () => (
    <p className="absolute inset-0 flex items-center justify-center text-sm text-stone-500">
      Đang mở thiệp...
    </p>
  ),
});

/** The working invitation of a theme, over the current page. */
export function QuickPreview({ theme, onClose }: { theme: CatalogTheme; onClose: () => void }) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto h-[100dvh] max-h-none w-full max-w-none bg-white p-0 text-stone-900 backdrop:bg-stone-950/70 sm:h-[min(56rem,calc(100dvh-2rem))] sm:w-fit sm:rounded-3xl"
    >
      <div className="flex h-full flex-col sm:flex-row">
        <div className="relative min-h-0 flex-1 bg-stone-100 sm:aspect-[390/800] sm:h-full sm:flex-none">
          <LiveInvitation themeCode={theme.code} guestName="Cô Hạnh và gia đình" showOpening />
        </div>
        <div className="flex shrink-0 items-center gap-3 border-t border-stone-200 px-4 py-3 sm:w-72 sm:flex-col sm:items-stretch sm:justify-end sm:gap-4 sm:border-t-0 sm:p-7">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="order-last flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stone-300 text-stone-700 hover:bg-stone-100 sm:order-first sm:mb-auto sm:self-end"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1 sm:flex-none">
            <h2
              id={titleId}
              className="truncate text-xl leading-tight [font-family:var(--font-display-serif)] sm:text-3xl sm:font-light sm:whitespace-normal"
            >
              {getShortThemeName(theme.name)}
            </h2>
            <p className="mt-0.5 text-xs text-stone-600 sm:text-sm">
              {getThemeTierLabel(theme.tier)}
            </p>
            <p className="mt-3 hidden text-sm leading-relaxed text-stone-600 sm:block">
              {getThemeBlurb(theme.code)}
            </p>
          </div>
          <Button asChild className="shrink-0 sm:h-12">
            <Link href={getCreateWeddingHref(theme.code)}>Dùng mẫu này</Link>
          </Button>
          <Link
            href={`/builder/demo?theme=${theme.code}`}
            className="hidden text-center text-sm underline underline-offset-4 sm:block"
          >
            Sửa thử, chưa cần tài khoản
          </Link>
        </div>
      </div>
    </dialog>
  );
}
