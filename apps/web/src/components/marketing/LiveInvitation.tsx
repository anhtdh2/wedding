"use client";

import * as React from "react";
import type { ThemeCode } from "@happywed/themes/registry";
import { cn } from "@happywed/ui";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";
import { createDemoContent, DEMO_WISHES } from "@/lib/demo-weddings";

const SCREEN_WIDTH = 390;

interface LiveInvitationProps {
  themeCode: ThemeCode;
  /** Empty names keep those of the sample couple. */
  groomName?: string;
  brideName?: string;
  guestName?: string;
  /** Start on the closed cover. */
  showOpening?: boolean;
  /** Off where a finger on the invitation should keep scrolling the page. */
  isTouchScrollable?: boolean;
}

/**
 * A real, working invitation that fills its parent. It is laid out 390px wide like on a phone, then
 * scaled; the transform also keeps the theme's fixed elements inside.
 */
export default function LiveInvitation({
  themeCode,
  groomName,
  brideName,
  guestName,
  showOpening = false,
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
      heroData: {
        ...demo.heroData,
        groomName: groomName?.trim() || demo.heroData.groomName,
        brideName: brideName?.trim() || demo.heroData.brideName,
      },
    };
  }, [themeCode, groomName, brideName]);
  const guest = React.useMemo(
    () => (guestName?.trim() ? { name: guestName.trim(), code: "preview" } : undefined),
    [guestName],
  );

  const scale = box ? box.width / SCREEN_WIDTH : 1;
  const screenHeight = box ? box.height / scale : 0;

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden">
      {box && box.width > 0 && (
        <div
          style={
            {
              width: SCREEN_WIDTH,
              height: screenHeight,
              transform: `scale(${scale})`,
              "--hw-screen": `${screenHeight}px`,
            } as React.CSSProperties
          }
          className={cn(
            "origin-top-left overflow-x-hidden overflow-y-auto [scrollbar-width:none]",
            isTouchScrollable ? "overscroll-contain" : "pointer-coarse:overflow-y-hidden",
          )}
        >
          <ThemeRenderer
            code={themeCode}
            data={content}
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
