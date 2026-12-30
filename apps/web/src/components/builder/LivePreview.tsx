"use client";

import * as React from "react";
import type { WeddingContent } from "@happywed/themes";
import { cn } from "@happywed/ui";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";

const PREVIEW_GUEST = { name: "Anh Tuấn & Gia đình", code: "preview" };

interface LivePreviewProps {
  content: WeddingContent;
  themeCode: string;
  viewport: "mobile" | "desktop";
  /** Counts "play the opening" requests; each one restarts the preview on the closed cover. */
  openingRun: number;
}

/** Memoized: with a deferred `content`, typing in the editor never waits for the theme to render. */
export const LivePreview = React.memo(function LivePreview({
  content,
  themeCode,
  viewport,
  openingRun,
}: LivePreviewProps) {
  return (
    // `translate-z-0` makes this frame the box for the theme's fixed elements (music button, dialogs)
    <div
      className={cn(
        "h-full w-full translate-z-0 overflow-hidden rounded-[2rem] border border-stone-300 bg-white shadow-2xl",
        viewport === "mobile" ? "max-h-[844px] max-w-[390px]" : "max-w-3xl",
      )}
    >
      <div className="h-full overflow-y-auto overscroll-contain">
        <ThemeRenderer
          code={themeCode}
          key={`${themeCode}-${openingRun}`}
          data={content}
          guest={PREVIEW_GUEST}
          isPreview
          showOpening={openingRun > 0}
        />
      </div>
    </div>
  );
});
