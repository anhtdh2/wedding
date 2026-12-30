import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { analyzeCouple, analyzePerson, convertSolarToLunar, rankThemesForCouple } from "./index";

describe("@happywed/astrology", () => {
  it("calculates Western Zodiac and Element accurately", () => {
    const leo = analyzePerson("1996-08-10");
    assert.equal(leo.zodiac.sign, "LEO");
    assert.equal(leo.zodiac.element, "FIRE");
    assert.equal(leo.zodiac.nameVi, "Sư Tử");

    const pisces = analyzePerson("1998-03-05");
    assert.equal(pisces.zodiac.sign, "PISCES");
    assert.equal(pisces.zodiac.element, "WATER");
    assert.equal(pisces.zodiac.nameVi, "Song Ngư");
  });

  it("handles Vietnamese Lunar New Year (Tet) boundary correctly for Can Chi & Ngu Hanh", () => {
    // Tet Mau Dan 1998 was Jan 28, 1998
    const beforeTet = analyzePerson("1998-01-20");
    assert.equal(beforeTet.eastern.lunarDate.year, 1997);
    assert.equal(beforeTet.eastern.canChi, "Đinh Sửu");
    assert.equal(beforeTet.eastern.nguHanh, "THUY"); // Giản Hạ Thủy

    const afterTet = analyzePerson("1998-01-29");
    assert.equal(afterTet.eastern.lunarDate.year, 1998);
    assert.equal(afterTet.eastern.canChi, "Mậu Dần");
    assert.equal(afterTet.eastern.nguHanh, "THO"); // Thành Đầu Thổ

    const lunarCheck = convertSolarToLunar(28, 1, 1998);
    assert.equal(lunarCheck.day, 1);
    assert.equal(lunarCheck.month, 1);
    assert.equal(lunarCheck.year, 1998);
  });

  it("analyzes couple synergy and ranks matching themes highest", () => {
    const synergy = analyzeCouple("1996-08-10", "1998-03-05");
    assert.ok(synergy.poeticSummaryVi.includes("Sư Tử"));
    assert.ok(synergy.poeticSummaryVi.includes("Song Ngư"));

    const ranked = rankThemesForCouple(synergy, [
      {
        id: "t1",
        code: "editorial-vogue-01",
        name: "Atelier Blanc",
        category: "HIGH_ART",
        tier: "COUTURE",
        previewImage: "/t1.webp",
        elements: ["AIR", "EARTH"],
        nguHanh: ["KIM"],
        styleTags: ["EDITORIAL"],
      },
      {
        id: "t2",
        code: "zodiac-water-01",
        name: "Lunar Tide",
        category: "ASTROLOGY",
        tier: "SIGNATURE",
        previewImage: "/t2.webp",
        elements: ["WATER", "FIRE"],
        nguHanh: ["THUY", "THO"],
        styleTags: ["FILM"],
      },
    ]);

    assert.equal(ranked[0]?.theme.code, "zodiac-water-01");
    assert.equal(ranked[0]?.isRecommended, true);
    assert.equal(ranked[0]?.badgeLabel, "Gợi ý theo Cung & Mệnh của bạn");
    assert.ok((ranked[0]?.matchScore ?? 0) > (ranked[1]?.matchScore ?? 0));
  });
});
