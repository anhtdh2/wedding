import assert from "node:assert/strict";
import { test } from "node:test";
import { hexToHsl, hslToHex } from "./color";

test("colors survive the trip to sliders and back", () => {
  assert.deepEqual(hexToHsl("#FF0000"), { h: 0, s: 100, l: 50 });
  assert.deepEqual(hexToHsl("#ffffff"), { h: 0, s: 0, l: 100 });
  assert.equal(hslToHex({ h: 120, s: 100, l: 50 }), "#00FF00");
  assert.equal(hslToHex({ h: 0, s: 0, l: 0 }), "#000000");
  for (const hex of ["#C9B8A8", "#C8102E", "#1F4E79", "#7A9A7E"]) {
    const back = hslToHex(hexToHsl(hex));
    for (const start of [1, 3, 5]) {
      const drift = parseInt(hex.slice(start, start + 2), 16) - parseInt(back.slice(start, start + 2), 16);
      assert.ok(Math.abs(drift) <= 3, `${hex} became ${back}`);
    }
  }
});
