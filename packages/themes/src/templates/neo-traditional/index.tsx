"use client";

import * as React from "react";
import { BaseThemeCanvas } from "../../shared/BaseThemeCanvas";
import type { WeddingThemeProps } from "../../types";

export function NeoTraditionalTheme(props: WeddingThemeProps) {
  return (
    <BaseThemeCanvas
      {...props}
      themeBadge="SON SẮT • TÂN CỔ ĐIỂN ĐÔNG DƯƠNG"
      heroFrameClassName="bg-[radial-gradient(circle_at_top,rgba(197,155,73,0.16),transparent_65%)]"
    />
  );
}
