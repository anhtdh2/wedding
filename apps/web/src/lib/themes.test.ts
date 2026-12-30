import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { pickInkOn, WeddingContentSchema } from "@happywed/themes";
import { getDemoSlug, THEMES } from "@happywed/themes/registry";
import type { CatalogTheme } from "./catalog";
import { getDemoWedding } from "./demo-weddings";
import { getThemePhoneImage } from "./theme-copy";
import { filterThemes, NO_FILTERS, STYLE_FILTERS } from "./theme-filters";
import { THEME_ELEMENTS, THEME_NGU_HANH, THEME_STYLE_TAGS } from "./theme-tags";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

test("there are 25 themes, each with known tags", () => {
  assert.equal(THEMES.length, 25);
  for (const theme of THEMES) {
    for (const [values, known] of [
      [theme.elements, THEME_ELEMENTS],
      [theme.nguHanh, THEME_NGU_HANH],
      [theme.styleTags, THEME_STYLE_TAGS],
    ] as const) {
      assert.ok(values.length > 0, theme.code);
      assert.ok(values.every((value) => (known as readonly string[]).includes(value)), theme.code);
    }
  }
});

test("every theme is readable in its own colors", () => {
  for (const { code, defaultConfig } of THEMES) {
    const { bg, surface, primary, accent, text, muted } = defaultConfig.colorPalette;
    for (const paper of [bg, surface]) {
      assert.ok(contrast(text, paper) >= 7, `${code}: text`);
      assert.ok(contrast(muted, paper) >= 4.5, `${code}: muted`);
      // Accent is for large titles, icons and lines. The gold of this theme only draws ornaments.
      if (code !== "neo-traditional-01") {
        assert.ok(contrast(accent, paper) >= 3, `${code}: accent`);
      }
    }
    assert.ok(contrast(pickInkOn(primary), primary) >= 4.5, `${code}: button`);
  }
});

test("every theme has a demo whose content is valid and whose photos exist", () => {
  for (const { code } of THEMES) {
    const demo = getDemoWedding(getDemoSlug(code));
    assert.ok(demo, code);
    assert.equal(demo.themeCode, code);
    assert.deepEqual(WeddingContentSchema.parse(demo.content), demo.content);

    const { heroData, gallery, loveStory, musicUrl } = demo.content;
    const files = [
      heroData.coverImageUrl,
      musicUrl,
      ...gallery.map((image) => image.url),
      ...loveStory.flatMap((chapter) => chapter.imageUrl ?? []),
    ];
    for (const file of files) {
      assert.ok(file && existsSync(path.join("public", file)), `${code}: ${file}`);
    }
    assert.ok(new Date(heroData.weddingDateIso) > new Date("2027-01-01"), code);
  }
  assert.equal(getDemoWedding("demo-khong-co"), null);
});

test("every theme has a share image and a phone screenshot", () => {
  for (const { code } of THEMES) {
    for (const file of [`/themes/${code}.webp`, getThemePhoneImage(code)]) {
      assert.ok(existsSync(path.join("public", file)), file);
    }
  }
});

test("every painting and material the themes use exists", () => {
  const folder = "../../packages/themes/src";
  const sources = (readdirSync(folder, { recursive: true }) as string[]).filter((file) => /\.(tsx?|css)$/.test(file));
  const used = sources.flatMap(
    (file) => readFileSync(path.join(folder, file), "utf8").match(/\/art\/[\w-]+\.webp/g) ?? [],
  );
  assert.ok(used.length > 10);
  for (const file of new Set(used)) assert.ok(existsSync(path.join("public", file)), file);
});

test("the renderer knows every theme", () => {
  const source = readFileSync("src/components/themes/ThemeRenderer.tsx", "utf8");
  for (const { code } of THEMES) assert.ok(source.includes(`"${code}": dynamic(`), code);
});

test("catalog filters combine", () => {
  const themes = THEMES as unknown as CatalogTheme[];
  const codes = (filters: Partial<typeof NO_FILTERS>) =>
    filterThemes(themes, { ...NO_FILTERS, ...filters }).map((theme) => theme.code);

  assert.equal(codes({}).length, THEMES.length);
  assert.deepEqual(codes({ style: "TRADITIONAL" }), [
    "royal-curtain-01",
    "neo-traditional-01",
    "letter-burgundy-01",
    "veil-garnet-01",
    "golden-joy-01",
    "storybook-lotus-01",
  ]);
  assert.deepEqual(codes({ style: "ASTROLOGY" }), ["zodiac-fire-01", "zodiac-water-01"]);
  assert.deepEqual(codes({ style: "TRADITIONAL", tier: "COUTURE", nguHanh: "THUY" }), []);
  for (const { value } of STYLE_FILTERS) assert.ok(codes({ style: value }).length > 0, value);
  for (const nguHanh of THEME_NGU_HANH) assert.ok(codes({ nguHanh }).length > 0, nguHanh);
});
