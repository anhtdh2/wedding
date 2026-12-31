import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DIA_CHI } from "./lunar";
import { analyzeCouple, analyzePerson } from "./matcher";
import { getZodiacSign } from "./zodiac";
import { CHI_STORIES, getPairStory, getPersonStory, NAP_AM_STORIES, PAIR_STORIES, SIGN_PERIODS, SIGN_STORIES } from "./stories";

describe("stories", () => {
  it("tells something for every year of the sixty-year cycle", () => {
    const seen = new Set<string>();
    for (let year = 1950; year < 2010; year++) {
      const { eastern } = analyzePerson(`${year}-07-01`);
      assert.ok(NAP_AM_STORIES[eastern.napAmVi], eastern.napAmVi);
      seen.add(eastern.napAmVi);
    }
    assert.equal(seen.size, 30);
    assert.equal(Object.keys(NAP_AM_STORIES).length, 30);
    assert.deepEqual(Object.keys(CHI_STORIES), [...DIA_CHI]);
  });

  it("gives each sign and each pair of elements words of its own", () => {
    const signs = Object.values(SIGN_STORIES);
    assert.equal(signs.length, 12);
    for (const field of ["title", "story", "unseen", "longsToHear"] as const) {
      assert.equal(new Set(signs.map((sign) => sign[field])).size, 12, field);
    }
    // Four elements, in any order, with themselves too
    assert.equal(Object.keys(PAIR_STORIES).length, 10);
    assert.equal(new Set(Object.values(PAIR_STORIES).map((pair) => pair.invitationLine)).size, 10);
  });

  it("shows the same first and last days as the calculation uses", () => {
    for (const [sign, [from, to]] of Object.entries(SIGN_PERIODS)) {
      assert.equal(getZodiacSign(...from), sign);
      assert.equal(getZodiacSign(...to), sign);
    }
  });

  it("finds the same pair story whoever comes first", () => {
    const days = Array.from({ length: 12 }, (_, month) => `1996-${String(month + 1).padStart(2, "0")}-10`);
    for (const groom of days) {
      for (const bride of days) {
        assert.equal(getPairStory(analyzeCouple(groom, bride)), getPairStory(analyzeCouple(bride, groom)));
      }
      assert.ok(getPersonStory(analyzePerson(groom)).yearStory);
    }
  });
});
