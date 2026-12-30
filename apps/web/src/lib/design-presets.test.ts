import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildThemeCssVars, createDefaultWeddingContent } from "@happywed/themes";
import { THEMES } from "@happywed/themes/registry";
import { FONT_PAIRINGS } from "./design-presets";

const LAYOUT = readFileSync("src/app/layout.tsx", "utf8");

/** The CSS variable a font resolves to, or undefined when it would fall back to a system font. */
function getFontVariable(display: string, body: string, part: "--hw-font-display" | "--hw-font-body") {
  const content = createDefaultWeddingContent({ groomName: "Phú", brideName: "Quỳnh" });
  const vars = buildThemeCssVars({ ...content, fonts: { display, body } }) as Record<string, string>;
  return vars[part]?.match(/^var\((--font-[a-z-]+)\)/)?.[1];
}

test("there are 12 font pairs, each with its own mood", () => {
  assert.equal(FONT_PAIRINGS.length, 12);
  assert.equal(new Set(FONT_PAIRINGS.map(({ name }) => name)).size, 12);
  assert.equal(new Set(FONT_PAIRINGS.map(({ fonts }) => `${fonts.display}+${fonts.body}`)).size, 12);
  for (const { name, note } of FONT_PAIRINGS) assert.ok(name && note, name);
});

test("every font couples or themes can use is loaded by the site", () => {
  for (const { fonts } of [...FONT_PAIRINGS, ...THEMES.map((theme) => theme.defaultConfig)]) {
    for (const part of ["--hw-font-display", "--hw-font-body"] as const) {
      const variable = getFontVariable(fonts.display, fonts.body, part);
      assert.ok(variable && LAYOUT.includes(`variable: "${variable}"`), `${fonts.display} + ${fonts.body}: ${variable}`);
    }
  }
});

test("every font of the site is loaded with Vietnamese letters, and none but the body font up front", () => {
  const fonts = [...LAYOUT.matchAll(/= [A-Z]\w+\(\{([^}]*)\}\)/g)].map((match) => match[1]!);
  assert.ok(fonts.length >= 14, `${fonts.length} fonts`);
  for (const options of fonts) assert.match(options, /subsets: \[[^\]]*"vietnamese"/);
  assert.ok(fonts.filter((options) => !options.includes("preload: false")).length <= 2);
});
