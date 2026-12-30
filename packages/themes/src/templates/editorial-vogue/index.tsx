"use client";

import * as React from "react";
import { BaseThemeCanvas } from "../../shared/BaseThemeCanvas";
import type { WeddingThemeProps } from "../../types";

export function EditorialVogueTheme(props: WeddingThemeProps) {
  return (
    <BaseThemeCanvas
      {...props}
      themeBadge="ATELIER BLANC • EDITORIAL ISSUE"
      heroFrameClassName="border-b border-stone-300/60"
    />
  );
}
