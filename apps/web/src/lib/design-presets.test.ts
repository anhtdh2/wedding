import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildThemeCssVars, createDefaultWeddingContent, getNameFit, pickInkOn } from "@happywed/themes";
import { THEMES } from "@happywed/themes/registry";
import { CLASSIC_PALETTES, FONT_PAIRINGS, NGU_HANH_PALETTES } from "./design-presets";
import { contrast } from "./fixtures/contrast";

const LAYOUT = readFileSync("src/app/layout.tsx", "utf8");

/** The CSS variable a font resolves to, or undefined when it would fall back to a system font. */
function getFontVariable(display: string, body: string, part: "--hw-font-display" | "--hw-font-body") {
  const content = createDefaultWeddingContent({ groomName: "Phú", brideName: "Quỳnh" });
  const vars = buildThemeCssVars({ ...content, fonts: { display, body } }) as Record<string, string>;
  return vars[part]?.match(/^var\((--font-[a-z-]+)\)/)?.[1];
}

test("there are 15 font pairs, each with its own mood", () => {
  assert.equal(FONT_PAIRINGS.length, 15);
  assert.equal(new Set(FONT_PAIRINGS.map(({ name }) => name)).size, 15);
  assert.equal(new Set(FONT_PAIRINGS.map(({ fonts }) => `${fonts.display}+${fonts.body}`)).size, 15);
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

test("couples can choose from 13 palettes besides the theme's own", () => {
  const palettes = [...CLASSIC_PALETTES, ...NGU_HANH_PALETTES];
  assert.equal(CLASSIC_PALETTES.length, 8);
  assert.equal(new Set(palettes.map(({ id }) => id)).size, 13);
  assert.equal(new Set(palettes.map(({ name }) => name)).size, 13);
  assert.equal(new Set(palettes.map(({ palette }) => JSON.stringify(palette))).size, 13);
});

test("every palette is readable: AA for all text, AAA for the running text", () => {
  for (const { id, palette } of [...CLASSIC_PALETTES, ...NGU_HANH_PALETTES]) {
    for (const color of Object.values(palette)) assert.match(color, /^#[0-9A-F]{6}$/i, id);
    for (const paper of [palette.bg, palette.surface]) {
      assert.ok(contrast(palette.text, paper) >= 7, `${id}: text ${contrast(palette.text, paper)}`);
      assert.ok(contrast(palette.muted, paper) >= 4.5, `${id}: muted ${contrast(palette.muted, paper)}`);
      assert.ok(contrast(palette.accent, paper) >= 4.5, `${id}: accent ${contrast(palette.accent, paper)}`);
    }
    const button = contrast(pickInkOn(palette.primary), palette.primary);
    assert.ok(button >= 4.5, `${id}: button ${button}`);
  }
});

test("a long name shrinks the lettering of the cover, a short one keeps it", () => {
  assert.equal(getNameFit("Minh Quân", "Thảo Vy"), 1);
  const long = getNameFit("Nguyễn Hoàng Thiên Phúc", "Vy");
  assert.ok(long < 0.7 && long >= 0.55);
  assert.equal(getNameFit("Vy", "Nguyễn Hoàng Thiên Phúc"), long);
  assert.equal(getNameFit("a".repeat(100), "Vy"), 0.55);
});
