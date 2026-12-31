"use client";

import * as React from "react";
import type { ThemeCode } from "@happywed/themes/registry";
import { cn } from "@happywed/ui";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";
import { createDemoContent, DEMO_WISHES } from "@/lib/demo-weddings";
import type { DesignChoices } from "@/lib/design-choices";

const PHONE_WIDTH = 390;

interface LiveInvitationProps {
  themeCode: ThemeCode;
  /** Empty names keep those of the sample couple. */
  groomName?: string;
  brideName?: string;
  guestName?: string;
  /** Colors, fonts and opening put on top of the theme's own. */
  design?: DesignChoices;
  /** Laid out as wide as its parent, like on a computer, instead of like on a phone. */
  isWide?: boolean;
  /** Start on the closed cover. */
  showOpening?: boolean;
  /** Play the theme's song. Off in small mockups: YouTube needs a player of full size. */
  hasSong?: boolean;
  /** Off where a finger on the invitation should keep scrolling the page. */
  isTouchScrollable?: boolean;
}

/**
 * A real, working invitation that fills its parent. It is laid out 390px wide like on a phone, then
 * scaled (unless `isWide`); the transform also keeps the theme's fixed elements inside.
 */
export default function LiveInvitation({
  themeCode,
  groomName,
  brideName,
  guestName,
  design,
  isWide = false,
  showOpening = false,
  hasSong = false,
  isTouchScrollable = true,
}: LiveInvitationProps) {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState<{ width: number; height: number } | null>(null);

  React.useLayoutEffect(() => {
    const element = boxRef.current;
    if (!element) return;
    const measure = () => setBox({ width: element.offsetWidth, height: element.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const content = React.useMemo(() => {
    const demo = createDemoContent(themeCode);
    return {
      ...demo,
      ...design,
      heroData: {
        ...demo.heroData,
        groomName: groomName?.trim() || demo.heroData.groomName,
        brideName: brideName?.trim() || demo.heroData.brideName,
      },
    };
  }, [themeCode, groomName, brideName, design]);
  const silentContent = React.useMemo(() => ({ ...content, musicUrl: "" }), [content]);
  const guest = React.useMemo(
    () => (guestName?.trim() ? { name: guestName.trim(), code: "preview" } : undefined),
    [guestName],
  );

  const scale = box && !isWide ? box.width / PHONE_WIDTH : 1;
  const screenHeight = box ? box.height / scale : 0;

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden">
      {box && box.width > 0 && (
        <div
          style={
            {
              width: isWide ? box.width : PHONE_WIDTH,
              height: screenHeight,
              transform: `scale(${scale})`,
              "--hw-screen": `${screenHeight}px`,
              "--hw-view": `${screenHeight}px`,
            } as React.CSSProperties
          }
          className={cn(
            "origin-top-left overflow-x-hidden overflow-y-auto [scrollbar-width:none]",
            isTouchScrollable ? "overscroll-contain" : "pointer-coarse:overflow-y-hidden",
          )}
        >
          <ThemeRenderer
            code={themeCode}
            data={hasSong && scale >= 1 ? content : silentContent}
            guest={guest}
            wishes={DEMO_WISHES}
            isPreview
            showOpening={showOpening}
          />
        </div>
      )}
    </div>
  );
}
