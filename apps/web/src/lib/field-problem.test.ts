import assert from "node:assert/strict";
import { test } from "node:test";
import { describeFieldProblem } from "./field-problem";

const FINE = { valueMissing: false, typeMismatch: false, tooShort: false, rangeUnderflow: false, rangeOverflow: false };
const field = (validity: Partial<typeof FINE>, type = "text") => ({
  type,
  minLength: 8,
  min: "1",
  max: "20",
  validity: { ...FINE, ...validity },
});

test("each problem has a message in Vietnamese that says what to do", () => {
  assert.match(describeFieldProblem(field({ valueMissing: true })), /điền mục này/);
  assert.match(describeFieldProblem(field({ typeMismatch: true }, "email")), /Email chưa đúng/);
  assert.match(describeFieldProblem(field({ tooShort: true })), /ít nhất 8 ký tự/);
  assert.match(describeFieldProblem(field({ rangeOverflow: true }, "number")), /từ 1 đến 20/);
  assert.match(describeFieldProblem(field({}, "url")), /xem lại/);
});
