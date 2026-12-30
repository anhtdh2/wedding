"use client";

import * as React from "react";
import type { ThemeRegistryEntry } from "../presets/define";
import type { WeddingThemeProps } from "../types";
import type { ThemeVariantConfig } from "../variant";

export interface ThemeFamilyProps extends WeddingThemeProps {
  code: string;
}

const VariantContext = React.createContext<ThemeVariantConfig>({});

/** The variant being drawn, for templates whose sections are written as plain components. */
export function useVariant<Variant extends ThemeVariantConfig>(): Variant {
  return React.useContext(VariantContext) as Variant;
}

/**
 * Turns a parametric template into the component of a family. A template is built once per theme, so its
 * sections keep their identity, and what a guest typed, when the invitation renders again.
 */
export function createFamily<Variant extends ThemeVariantConfig>(
  presets: Record<string, ThemeRegistryEntry<Variant>>,
  createTheme: (variant: Variant) => React.ComponentType<WeddingThemeProps>,
): React.ComponentType<ThemeFamilyProps> {
  const themes = new Map<string, React.ComponentType<WeddingThemeProps>>();
  const [firstCode] = Object.keys(presets) as [string];

  return function ThemeFamily({ code, ...props }: ThemeFamilyProps) {
    const known = Object.hasOwn(presets, code) ? code : firstCode;
    const { variant } = presets[known]!;
    let Theme = themes.get(known);
    if (!Theme) {
      Theme = createTheme(variant);
      themes.set(known, Theme);
    }
    return (
      <VariantContext.Provider value={variant}>
        <Theme {...props} />
      </VariantContext.Provider>
    );
  };
}
