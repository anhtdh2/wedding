"use client";

import * as React from "react";
import { BaseThemeCanvas } from "../../shared/BaseThemeCanvas";
import type { WeddingThemeProps } from "../../types";

export function ZodiacFireTheme(props: WeddingThemeProps) {
  return (
    <BaseThemeCanvas
      {...props}
      themeBadge="SOLSTICE FLAME • NGUYÊN TỐ LỬA"
      heroFrameClassName="bg-[radial-gradient(circle_at_top,rgba(244,194,127,0.18),transparent_60%)]"
    />
  );
}
