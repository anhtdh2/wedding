"use client";

import * as React from "react";
import type { CatalogTheme } from "@/lib/catalog";
import { QuickPreview } from "./QuickPreview";
import { ThemeCard } from "./ThemeCard";

/** A row of phones to swipe through. */
export function FeaturedThemes({ themes }: { themes: CatalogTheme[] }) {
  const [preview, setPreview] = React.useState<CatalogTheme | null>(null);
  return (
    <>
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pt-3 pb-6 [scrollbar-width:thin] sm:-mx-6 sm:scroll-px-6 sm:gap-7 sm:px-6">
        {themes.map((theme) => (
          <li key={theme.code} className="w-56 shrink-0 snap-start sm:w-64">
            <ThemeCard theme={theme} onPreview={() => setPreview(theme)} />
          </li>
        ))}
      </ul>
      {preview && (
        <QuickPreview
          theme={preview}
          themes={themes}
          onThemeChange={setPreview}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
