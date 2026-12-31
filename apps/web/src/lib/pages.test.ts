import assert from "node:assert/strict";
import { test } from "node:test";
import { getPage, getPageNumbers, parsePage, withPage } from "./pages";

test("pager: every number while there are few pages", () => {
  assert.deepEqual(getPageNumbers(1, 1), [1]);
  assert.deepEqual(getPageNumbers(3, 7), [1, 2, 3, 4, 5, 6, 7]);
});

test("pager: always seven places, with the first, current and last page among them", () => {
  assert.deepEqual(getPageNumbers(1, 11), [1, 2, 3, 4, 5, null, 11]);
  assert.deepEqual(getPageNumbers(6, 11), [1, null, 5, 6, 7, null, 11]);
  assert.deepEqual(getPageNumbers(11, 11), [1, null, 7, 8, 9, 10, 11]);
  for (let page = 1; page <= 11; page++) {
    const numbers = getPageNumbers(page, 11);
    assert.equal(numbers.length, 7);
    for (const needed of [1, page, 11]) assert.ok(numbers.includes(needed), `${needed} on page ${page}`);
  }
});

test("a page of a list: fixed size, and never past the end", () => {
  const items = Array.from({ length: 26 }, (_, index) => index);
  assert.deepEqual(getPage(items, 12, 1).shown.length, 12);
  assert.deepEqual(getPage(items, 12, 3), { shown: [24, 25], page: 3, pageCount: 3 });
  assert.equal(getPage(items, 12, 99).page, 3);
  assert.deepEqual(getPage([], 12, 2), { shown: [], page: 1, pageCount: 1 });
});

test("the page travels in the address", () => {
  assert.equal(withPage("", 1), "");
  assert.equal(withPage("", 2), "?trang=2");
  assert.equal(withPage("?color=red", 3), "?color=red&trang=3");
  assert.equal(parsePage({ trang: "3" }), 3);
  for (const typed of ["0", "-2", "abc", "1.5", undefined]) assert.equal(parsePage({ trang: typed }), 1);
});
