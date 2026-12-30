import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveCurrentRole } from "./current-role";

test("an admin who was demoted loses the role at once, whatever the token says", async () => {
  const token = { id: "u1", role: "ADMIN" } as const;
  assert.equal(await resolveCurrentRole(token, async () => "USER"), "USER");
  assert.equal(await resolveCurrentRole(token, async () => "ADMIN"), "ADMIN");
});

test("an admin whose account was deleted has no admin role", async () => {
  assert.equal(await resolveCurrentRole({ id: "u1", role: "ADMIN" }, async () => null), "USER");
});

test("other users never cause a database read or gain a role", async () => {
  const role = await resolveCurrentRole({ id: "u2", role: "USER" }, async () => {
    throw new Error("must not be called");
  });
  assert.equal(role, "USER");
});
