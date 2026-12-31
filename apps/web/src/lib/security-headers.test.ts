import assert from "node:assert/strict";
import { test } from "node:test";
import { buildContentSecurityPolicy } from "./security-headers";

function getSources(policy: string, directive: string): string[] {
  const found = policy.split("; ").find((part) => part.startsWith(`${directive} `));
  return found?.split(" ").slice(1) ?? [];
}

test("CSP: photos and music may come from the media address, scripts may not", () => {
  const policy = buildContentSecurityPolicy({
    mediaUrl: "https://cdn.happywed.vn/some/path",
    isDevelopment: false,
  });
  assert.ok(getSources(policy, "img-src").includes("https://cdn.happywed.vn"));
  assert.ok(getSources(policy, "img-src").includes("https://img.vietqr.io"));
  assert.ok(getSources(policy, "media-src").includes("https://cdn.happywed.vn"));
  assert.deepEqual(getSources(policy, "script-src"), ["'self'", "'unsafe-inline'"]);
  assert.deepEqual(getSources(policy, "frame-src"), ["'self'", "https://www.youtube-nocookie.com"]);
  assert.deepEqual(getSources(policy, "object-src"), ["'none'"]);
});

test("CSP: a missing or broken media address cannot add anything to the policy", () => {
  const expected = buildContentSecurityPolicy({ isDevelopment: false });
  for (const mediaUrl of ["", "not a url", "javascript:alert(1)", "; script-src *"]) {
    assert.equal(buildContentSecurityPolicy({ mediaUrl, isDevelopment: false }), expected);
  }
});

test("CSP: only development may evaluate code", () => {
  assert.match(buildContentSecurityPolicy({ isDevelopment: true }), /'unsafe-eval'/);
  assert.doesNotMatch(buildContentSecurityPolicy({ isDevelopment: false }), /'unsafe-eval'|\bws:/);
});
