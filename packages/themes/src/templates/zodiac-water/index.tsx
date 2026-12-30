"use client";

import * as React from "react";
import { BaseThemeCanvas } from "../../shared/BaseThemeCanvas";
import type { WeddingThemeProps } from "../../types";

export function ZodiacWaterTheme(props: WeddingThemeProps) {
  return (
    <BaseThemeCanvas
      {...props}
      themeBadge="LUNAR TIDE • NGUYÊN TỐ NƯỚC"
      heroFrameClassName="bg-[radial-gradient(circle_at_top,rgba(125,162,196,0.22),transparent_60%)]"
    />
  );
}
