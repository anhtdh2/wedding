import {
  AmbientEffectSchema,
  ColorPaletteSchema,
  FontsSchema,
  OpeningStyleSchema,
  SectionIdSchema,
} from "@happywed/themes";
import { z } from "zod";

// `Theme.defaultConfig` is free-form JSON: drop any invalid field instead of failing the request
const themeDefaultsSchema = z
  .object({
    openingStyle: OpeningStyleSchema.optional().catch(undefined),
    ambientEffect: AmbientEffectSchema.optional().catch(undefined),
    sectionOrder: z.array(SectionIdSchema).min(1).optional().catch(undefined),
    enabledSections: z.record(SectionIdSchema, z.boolean()).optional().catch(undefined),
    colorPalette: ColorPaletteSchema.optional().catch(undefined),
    fonts: FontsSchema.optional().catch(undefined),
  })
  .catch({});

export type ThemeDefaults = z.infer<typeof themeDefaultsSchema>;

export function parseThemeDefaults(defaultConfig: unknown): ThemeDefaults {
  return themeDefaultsSchema.parse(defaultConfig);
}
