"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { WeddingThemeProps } from "@happywed/themes";
import { getThemeFamily, type ThemeFamily } from "@happywed/themes/families";

/** One chunk per family: a guest on 4G downloads the layout of their invitation, not all of them. */
const FAMILIES: Record<ThemeFamily, React.ComponentType<WeddingThemeProps & { code: string }>> = {
  "arch-frame": dynamic(() => import("@happywed/themes/templates/arch-frame")),
  "love-letter": dynamic(() => import("@happywed/themes/templates/love-letter")),
  "imperial-lacquer": dynamic(() => import("@happywed/themes/templates/imperial-lacquer")),
  "split-editorial": dynamic(() => import("@happywed/themes/templates/split-editorial")),
  "crystal-glass": dynamic(() => import("@happywed/themes/templates/crystal-glass")),
  "bento-grid": dynamic(() => import("@happywed/themes/templates/bento-grid")),
  "minimal-type": dynamic(() => import("@happywed/themes/templates/minimal-type")),
  "color-veil": dynamic(() => import("@happywed/themes/templates/color-veil")),
  "storybook": dynamic(() => import("@happywed/themes/templates/storybook")),
  "antique-mirror": dynamic(() => import("@happywed/themes/templates/antique-mirror")),
  "vintage-film": dynamic(() => import("@happywed/themes/templates/vintage-film")),
  "seoul-lookbook": dynamic(() => import("@happywed/themes/templates/seoul-lookbook")),
  "royal-curtain": dynamic(() => import("@happywed/themes/templates/royal-curtain")),
  "coastal-passport": dynamic(() => import("@happywed/themes/templates/coastal-passport")),
  "newsprint-gazette": dynamic(() => import("@happywed/themes/templates/newsprint-gazette")),
  "golden-joy": dynamic(() => import("@happywed/themes/templates/golden-joy")),
  "editorial-vogue": dynamic(() => import("@happywed/themes/templates/editorial-vogue")),
  "quiet-luxury": dynamic(() => import("@happywed/themes/templates/quiet-luxury")),
  "neo-traditional": dynamic(() => import("@happywed/themes/templates/neo-traditional")),
  "zodiac-fire": dynamic(() => import("@happywed/themes/templates/zodiac-fire")),
  "zodiac-water": dynamic(() => import("@happywed/themes/templates/zodiac-water")),
  "cinema": dynamic(() => import("@happywed/themes/templates/cinema")),
  "lock-screen": dynamic(() => import("@happywed/themes/templates/lock-screen")),
  "pop-up": dynamic(() => import("@happywed/themes/templates/pop-up")),
  "kinetic-type": dynamic(() => import("@happywed/themes/templates/kinetic-type")),
  "ink-wash": dynamic(() => import("@happywed/themes/templates/ink-wash")),
  "photo-orbit": dynamic(() => import("@happywed/themes/templates/photo-orbit")),
  "vinyl-record": dynamic(() => import("@happywed/themes/templates/vinyl-record")),
  "river-lantern": dynamic(() => import("@happywed/themes/templates/river-lantern")),
};

/** An invitation drawn by the family of its theme. An unknown code falls back to the default theme. */
export function ThemeRenderer(props: WeddingThemeProps & { code: string }) {
  const Family = FAMILIES[getThemeFamily(props.code)];
  return <Family {...props} />;
}
