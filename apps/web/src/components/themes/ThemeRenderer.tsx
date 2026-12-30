"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { WeddingThemeProps } from "@happywed/themes";
import { toThemeCode, type ThemeCode } from "@happywed/themes/registry";

/** One chunk per theme: a guest on 4G downloads the theme of their invitation, not all of them. */
const COMPONENTS: Record<ThemeCode, React.ComponentType<WeddingThemeProps>> = {
  "seoul-lookbook-01": dynamic(() =>
    import("@happywed/themes/templates/seoul-lookbook").then((m) => m.SeoulLookbookTheme),
  ),
  "royal-curtain-01": dynamic(() =>
    import("@happywed/themes/templates/royal-curtain").then((m) => m.RoyalCurtainTheme),
  ),
  "quiet-luxury-01": dynamic(() =>
    import("@happywed/themes/templates/quiet-luxury").then((m) => m.QuietLuxuryTheme),
  ),
  "vintage-film-01": dynamic(() =>
    import("@happywed/themes/templates/vintage-film").then((m) => m.VintageFilmTheme),
  ),
  "newsprint-gazette-01": dynamic(() =>
    import("@happywed/themes/templates/newsprint-gazette").then((m) => m.NewsprintGazetteTheme),
  ),
  "coastal-passport-01": dynamic(() =>
    import("@happywed/themes/templates/coastal-passport").then((m) => m.CoastalPassportTheme),
  ),
  "zodiac-fire-01": dynamic(() =>
    import("@happywed/themes/templates/zodiac-fire").then((m) => m.ZodiacFireTheme),
  ),
  "zodiac-water-01": dynamic(() =>
    import("@happywed/themes/templates/zodiac-water").then((m) => m.ZodiacWaterTheme),
  ),
  "editorial-vogue-01": dynamic(() =>
    import("@happywed/themes/templates/editorial-vogue").then((m) => m.EditorialVogueTheme),
  ),
  "neo-traditional-01": dynamic(() =>
    import("@happywed/themes/templates/neo-traditional").then((m) => m.NeoTraditionalTheme),
  ),
  "letter-ivory-01": dynamic(() =>
    import("@happywed/themes/templates/love-letter").then((m) => m.LoveLetterIvory),
  ),
  "letter-blush-01": dynamic(() =>
    import("@happywed/themes/templates/love-letter").then((m) => m.LoveLetterBlush),
  ),
  "letter-sage-01": dynamic(() =>
    import("@happywed/themes/templates/love-letter").then((m) => m.LoveLetterSage),
  ),
  "letter-navy-01": dynamic(() =>
    import("@happywed/themes/templates/love-letter").then((m) => m.LoveLetterNavy),
  ),
  "letter-burgundy-01": dynamic(() =>
    import("@happywed/themes/templates/love-letter").then((m) => m.LoveLetterBurgundy),
  ),
  "letter-cocoa-01": dynamic(() =>
    import("@happywed/themes/templates/love-letter").then((m) => m.LoveLetterCocoa),
  ),
  "veil-ocean-01": dynamic(() =>
    import("@happywed/themes/templates/color-veil").then((m) => m.ColorVeilTheme),
  ),
  "veil-forest-01": dynamic(() =>
    import("@happywed/themes/templates/color-veil").then((m) => m.ColorVeilTheme),
  ),
  "veil-mocha-01": dynamic(() =>
    import("@happywed/themes/templates/color-veil").then((m) => m.ColorVeilTheme),
  ),
  "veil-garnet-01": dynamic(() =>
    import("@happywed/themes/templates/color-veil").then((m) => m.ColorVeilTheme),
  ),
  "antique-mirror-01": dynamic(() =>
    import("@happywed/themes/templates/antique-mirror").then((m) => m.AntiqueMirrorTheme),
  ),
  "golden-joy-01": dynamic(() =>
    import("@happywed/themes/templates/golden-joy").then((m) => m.GoldenJoyTheme),
  ),
  "storybook-sakura-01": dynamic(() =>
    import("@happywed/themes/templates/storybook").then((m) => m.StorybookSakura),
  ),
  "storybook-maple-01": dynamic(() =>
    import("@happywed/themes/templates/storybook").then((m) => m.StorybookMaple),
  ),
  "storybook-lotus-01": dynamic(() =>
    import("@happywed/themes/templates/storybook").then((m) => m.StorybookLotus),
  ),
};

/** An invitation drawn by its theme. An unknown code falls back to the default theme. */
export function ThemeRenderer({ code, ...props }: WeddingThemeProps & { code: string }) {
  const Theme = COMPONENTS[toThemeCode(code)];
  return <Theme {...props} />;
}
