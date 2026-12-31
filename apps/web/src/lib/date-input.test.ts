import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays,
  addMonths,
  formatTypedDay,
  leadingBlanks,
  lunarLabel,
  parseIsoDay,
  readTypedDay,
  toIsoDay,
  toTypedDay,
} from "./date-input";

test("typing digits gives a Vietnamese date", () => {
  const typed = [..."05081996"].reduce((text, digit) => formatTypedDay(text + digit), "");
  assert.equal(typed, "05/08/1996");
  assert.equal(formatTypedDay("5/"), "05/");
  assert.equal(formatTypedDay("5/8/1996"), "05/08/1996");
  assert.equal(formatTypedDay("05/08/19967"), "05/08/1996");
  // Deleting must be able to go past a slash
  assert.equal(formatTypedDay("05/0"), "05/0");
  assert.equal(formatTypedDay("05"), "05");
  assert.equal(formatTypedDay(""), "");
});

test("only finished, real dates are read", () => {
  assert.equal(readTypedDay("05/08/1996"), "1996-08-05");
  assert.equal(readTypedDay("29/02/2024"), "2024-02-29");
  for (const text of ["", "05/08", "31/02/1996", "29/02/2023", "00/01/2000", "10/13/2000"]) {
    assert.equal(readTypedDay(text), null, text);
  }
  assert.equal(toTypedDay("1996-08-05"), "05/08/1996");
  assert.equal(toTypedDay("2027-11-21T18:00"), "21/11/2027");
  assert.equal(toTypedDay(""), "");
});

test("moving through the calendar stays on real days", () => {
  const start = parseIsoDay("2026-12-31")!;
  assert.equal(toIsoDay(addDays(start, 1)), "2027-01-01");
  assert.equal(toIsoDay(addMonths(start, 2)), "2027-02-28");
  assert.equal(toIsoDay(addMonths(parseIsoDay("2027-01-15")!, -1)), "2026-12-15");
});

test("weeks start on Monday and carry the lunar day", () => {
  // 1 February 2027 is a Monday, 1 August 2027 a Sunday
  assert.equal(leadingBlanks(2027, 2), 0);
  assert.equal(leadingBlanks(2027, 8), 6);
  // Tết Đinh Mùi
  assert.equal(lunarLabel({ year: 2027, month: 2, day: 6 }), "1/1");
  assert.equal(lunarLabel({ year: 2027, month: 2, day: 7 }), "2");
});
