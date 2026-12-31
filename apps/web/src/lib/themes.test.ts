import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { findSong } from "@happywed/themes/songs";
import { pickInkOn, WeddingContentSchema, type WeddingThemeProps } from "@happywed/themes";
import {
  getDemoSlug,
  getThemeFamily,
  isThemeCode,
  THEME_FAMILIES,
  THEME_REGISTRY,
  THEMES,
  THEMES_BY_FAMILY,
} from "@happywed/themes/registry";
import * as React from "react";
import { renderToString } from "react-dom/server";
import type { CatalogTheme } from "./catalog";
import { CLASSIC_WEDDINGS } from "./demo/classic";
import { getDemoWedding } from "./demo-weddings";
import { contrast } from "./fixtures/contrast";
import { getThemePhoneImage } from "./theme-copy";
import {
  filterThemes,
  NO_FILTERS,
  parseFilterSearch,
  STYLE_FILTERS,
  toFilterSearch,
  type ThemeFilters,
} from "./theme-filters";
import { COLOR_FILTERS, searchThemes } from "./theme-search";
import { THEME_ELEMENTS, THEME_NGU_HANH, THEME_STYLE_TAGS } from "./theme-tags";

const COLOR_TAGS = ["CREAM", "RED", "BLUSH", "BLUE", "GREEN", "BROWN", "DARK", "GOLD"];

test("there are more than 100 themes, each with its own code, name and known tags", () => {
  assert.ok(THEMES.length >= 100, `${THEMES.length} themes`);
  for (const values of [
    THEMES.map((theme) => theme.code),
    THEMES.map((theme) => theme.name),
    THEMES.map((theme) => theme.blurb),
    THEMES.map((theme) => getDemoSlug(theme.code)),
  ]) {
    assert.deepEqual(
      values.filter((value, index) => values.indexOf(value) !== index),
      [],
    );
  }
  for (const theme of THEMES) {
    assert.ok(["SIGNATURE", "COUTURE"].includes(theme.tier), theme.code);
    assert.ok(COLOR_TAGS.includes(theme.colorTag), theme.code);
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

test("the themes of the first 25 invitations are all still there", () => {
  for (const code of Object.keys(CLASSIC_WEDDINGS)) assert.ok(isThemeCode(code), code);
  assert.equal(Object.keys(CLASSIC_WEDDINGS).length, 25);
});

test("every theme is readable in its own colors", () => {
  for (const { code, defaultConfig } of THEMES) {
    const { bg, surface, primary, accent, text, muted } = defaultConfig.colorPalette;
    for (const paper of [bg, surface]) {
      assert.ok(contrast(text, paper) >= 7, `${code}: text`);
      assert.ok(contrast(muted, paper) >= 4.5, `${code}: muted`);
      assert.ok(contrast(accent, paper) >= 4.5, `${code}: accent`);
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
      ...gallery.map((image) => image.url),
      ...loveStory.flatMap((chapter) => chapter.imageUrl ?? []),
    ];
    assert.ok(findSong(musicUrl), `${code}: song`);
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

test("every family has its own component and draws every theme it lists", async () => {
  // The test runner compiles JSX to React.createElement, which Next.js does not need in scope
  Object.assign(globalThis, { React });
  const renderer = readFileSync("src/components/themes/ThemeRenderer.tsx", "utf8");
  for (const [family, { prefix }] of Object.entries(THEME_FAMILIES)) {
    assert.ok(renderer.includes(`import("@happywed/themes/templates/${family}")`), family);
    const template = await import(`../../../../packages/themes/src/templates/${family}/index.tsx`);
    const Family = template.default as React.ComponentType<WeddingThemeProps & { code: string }>;
    const themes = THEMES.filter((theme) => theme.family === family);
    assert.ok(themes.length > 0, family);
    for (const { code } of themes) {
      assert.equal(getThemeFamily(code), family, `${code} should start with ${prefix}`);
      const { content } = getDemoWedding(getDemoSlug(code))!;
      const html = renderToString(
        React.createElement(Family, { code, data: { ...content, openingStyle: "NONE" }, wishes: [], isPreview: true }),
      );
      assert.ok(html.includes("<h1") && html.includes(content.heroData.brideName), code);
    }
  }
});

test("neighbors in the catalog and in a family do not show the same photos", () => {
  const photosOf = (code: string) => {
    const { heroData, gallery } = getDemoWedding(getDemoSlug(code))!.content;
    return { cover: heroData.coverImageUrl, all: gallery.map((image) => image.url) };
  };
  for (const list of [THEMES, ...THEMES_BY_FAMILY.map((family) => family.themes)]) {
    list.slice(1).forEach((theme, index) => {
      const previous = list[index]!;
      // Storybook opens on a painted couple instead of the cover photo
      if ([theme.family, previous.family].includes("storybook")) return;
      assert.notEqual(photosOf(theme.code).cover, photosOf(previous.code).cover, `${previous.code}, ${theme.code}`);
    });
  }
  for (const { themes } of THEMES_BY_FAMILY) {
    themes.slice(1).forEach((theme, index) => {
      const previous = photosOf(themes[index]!.code).all;
      const shared = photosOf(theme.code).all.filter((url) => previous.includes(url));
      assert.deepEqual(shared, [], `${themes[index]!.code}, ${theme.code}`);
    });
  }
});

test("no two sample couples have the same names", () => {
  const couples = THEMES.map(({ code }) => {
    const { groomName, brideName } = getDemoWedding(getDemoSlug(code))!.content.heroData;
    return `${groomName} & ${brideName}`;
  });
  assert.equal(new Set(couples).size, couples.length);
});

test("catalog filters combine", () => {
  const themes = THEMES as unknown as CatalogTheme[];
  const codes = (filters: Partial<typeof NO_FILTERS>) =>
    filterThemes(themes, { ...NO_FILTERS, ...filters }).map((theme) => theme.code);

  assert.equal(codes({}).length, THEMES.length);
  assert.deepEqual(codes({ style: "ASTROLOGY" }), ["zodiac-fire-01", "zodiac-water-01"]);
  const both = codes({ style: "TRADITIONAL", tier: "COUTURE" });
  assert.ok(both.length > 0 && both.length < codes({ style: "TRADITIONAL" }).length);
  for (const code of both) {
    assert.equal(THEME_REGISTRY[code].tier, "COUTURE");
    assert.ok(THEME_REGISTRY[code].styleTags.includes("TRADITIONAL"), code);
  }
  for (const { value } of STYLE_FILTERS) assert.ok(codes({ style: value }).length > 0, value);
  for (const nguHanh of THEME_NGU_HANH) assert.ok(codes({ nguHanh }).length > 0, nguHanh);
});

test("a color dot leaves only the themes of that color", () => {
  const themes = THEMES as unknown as CatalogTheme[];
  const counts = COLOR_FILTERS.map(({ value }) => {
    const found = filterThemes(themes, { ...NO_FILTERS, color: value });
    assert.ok(found.length > 0 && found.every((theme) => theme.colorTag === value), value);
    return found.length;
  });
  assert.equal(counts.reduce((sum, count) => sum + count, 0), THEMES.length);
  const arches = filterThemes(themes, { ...NO_FILTERS, color: "BLUSH", family: "arch-frame" });
  assert.ok(arches.length > 0 && arches.every((theme) => theme.family === "arch-frame"));
});

test("search works with and without Vietnamese accents", () => {
  const search = (query: string) => searchThemes(THEMES as unknown as CatalogTheme[], query);
  const families = (query: string) => new Set(search(query).map((theme) => theme.family));

  assert.equal(search("  ").length, THEMES.length);
  assert.equal(search("không có đâu").length, 0);
  assert.deepEqual(families("vom"), new Set(["arch-frame"]));
  assert.deepEqual(families("bento"), new Set(["bento-grid"]));
  assert.deepEqual(search("VÒM"), search("vom"));
  assert.deepEqual(search("vo\u0300m"), search("vòm"));
  assert.ok(families("ao dai").has("imperial-lacquer") && families("áo dài").has("royal-curtain"));
  assert.ok(search("bien").some((theme) => theme.colorTag === "BLUE"));
  // Without accents both "son" and "sơn" are meant, with accents only the one typed
  const plain = search("son");
  assert.ok(plain.some((theme) => theme.colorTag === "RED") && families("son").has("imperial-lacquer"));
  assert.ok(search("sơn").length > 0 && search("sơn").length < plain.length);
  assert.ok(search("sơn").every((theme) => plain.includes(theme)));
  assert.deepEqual(search("vòm xanh"), search("vom xanh"));
  for (const theme of THEMES) assert.ok(search(theme.name).some((found) => found.code === theme.code), theme.name);
});

test("filters survive the trip through a shared link", () => {
  const filters: ThemeFilters = {
    query: "áo dài & hoa",
    style: "TRADITIONAL",
    color: "RED",
    family: "royal-curtain",
    nguHanh: "HOA",
    tier: "COUTURE",
  };
  const search = toFilterSearch(filters);
  assert.match(search, /^\?style=traditional&color=red&/);
  const params = Object.fromEntries(new URLSearchParams(search));
  assert.deepEqual(parseFilterSearch(params), filters);
  assert.equal(toFilterSearch(NO_FILTERS), "");
  assert.deepEqual(parseFilterSearch({}), NO_FILTERS);
  assert.deepEqual(parseFilterSearch({ style: "<script>", color: ["red", "blue"], tier: "FREE" }), {
    ...NO_FILTERS,
    color: "RED",
  });
});
