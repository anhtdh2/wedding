import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createDefaultWeddingContent, WeddingContentSchema } from "@happywed/themes";
import { coupleDraft, formatCouple } from "./couple-draft";
import { getChoicesFor, parseDesignDraft } from "./design-choices";
import { designDraft, saveDesignDraft } from "./design-draft";
import { CLASSIC_PALETTES, FONT_PAIRINGS } from "./design-presets";

class MemoryStorage {
  private items = new Map<string, string>();
  getItem = (key: string) => this.items.get(key) ?? null;
  setItem = (key: string, value: string) => void this.items.set(key, value);
}

const CHOICES = {
  colorPalette: CLASSIC_PALETTES[1]!.palette,
  fonts: FONT_PAIRINGS[1]!.fonts,
  openingStyle: "CURTAIN" as const,
};

beforeEach(() => {
  Object.assign(globalThis, { localStorage: new MemoryStorage(), sessionStorage: new MemoryStorage() });
});

test("a mix made in the preview reaches the new invitation unchanged", () => {
  saveDesignDraft("arch-pearl-01", CHOICES);
  const choices = getChoicesFor(designDraft.read(), "arch-pearl-01");
  assert.deepEqual(choices, CHOICES);

  // What the wizard sends, read again by the server
  const sent = JSON.parse(JSON.stringify({ ...choices, themeCode: "arch-pearl-01" })) as unknown;
  const received = getChoicesFor(parseDesignDraft(sent), "arch-pearl-01");
  const content = createDefaultWeddingContent({ groomName: "Hoàng Anh", brideName: "Hương", ...received });
  assert.deepEqual(WeddingContentSchema.parse(content), content);
  assert.deepEqual(content.colorPalette, CHOICES.colorPalette);
  assert.deepEqual(content.fonts, CHOICES.fonts);
  assert.equal(content.openingStyle, "CURTAIN");
});

test("a mix belongs to one theme, and an untouched theme clears it", () => {
  saveDesignDraft("arch-pearl-01", { openingStyle: "MIRROR" });
  assert.equal(getChoicesFor(designDraft.read(), "letter-blush-01"), null);
  assert.equal(getChoicesFor(designDraft.read(), undefined), null);
  assert.deepEqual(getChoicesFor(designDraft.read(), "arch-pearl-01"), { openingStyle: "MIRROR" });
  saveDesignDraft("letter-blush-01", {});
  assert.equal(designDraft.read(), null);
});

test("parts of a mix that cannot be used are left out", () => {
  const palette = { ...CHOICES.colorPalette, bg: "red; background: url(x)" };
  assert.deepEqual(
    parseDesignDraft({ themeCode: "a", colorPalette: palette, fonts: { display: "Lora" }, openingStyle: "BOOM" }),
    { themeCode: "a" },
  );
  assert.equal(parseDesignDraft({ colorPalette: CHOICES.colorPalette }), null);
  assert.equal(parseDesignDraft("x"), null);
  assert.equal(getChoicesFor(parseDesignDraft({ themeCode: "a" }), "a"), null);
});

test("names saved before the site changed its name are still there", () => {
  sessionStorage.setItem("happywed:couple", JSON.stringify({ groomName: "Tuấn Kiệt", brideName: "Minh Anh" }));
  assert.equal(formatCouple(coupleDraft.read()), "Tuấn Kiệt & Minh Anh");
  coupleDraft.write({ groomName: "Hoàng Anh", brideName: "Hương" });
  assert.equal(formatCouple(coupleDraft.read()), "Hoàng Anh & Hương");
  assert.ok(localStorage.getItem("thiephong:couple"));
});

test("broken or blocked storage never breaks the page", () => {
  localStorage.setItem("thiephong:couple", "{oops");
  assert.equal(formatCouple(coupleDraft.read()), null);
  const blocked = () => {
    throw new Error("blocked");
  };
  Object.assign(globalThis, { localStorage: { getItem: blocked, setItem: blocked } });
  coupleDraft.write({ groomName: "Hoàng Anh", brideName: "Hương" });
  assert.equal(formatCouple(coupleDraft.read()), "Hoàng Anh & Hương");
});
