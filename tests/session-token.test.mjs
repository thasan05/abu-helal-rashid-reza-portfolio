import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { SignJWT } from "jose";
import {
  SessionSecretError,
  adminRedirectPath,
  createSessionToken,
  getSessionSecret,
  verifySessionToken,
} from "../src/lib/auth/token.ts";

const user = { userId: "u1", username: "owner", role: "admin" };
const secret = "a".repeat(32);

afterEach(() => {
  delete process.env.ADMIN_SESSION_SECRET;
});

test("signs and verifies with a configured secret", async () => {
  process.env.ADMIN_SESSION_SECRET = secret;
  const { issuedAt, ...rest } = await verifySessionToken(await createSessionToken(user));
  assert.deepEqual(rest, user);
  assert.ok(Math.abs(issuedAt - Date.now() / 1000) < 5);
});

test("refuses to sign when the secret is missing, blank or short", async () => {
  for (const value of [undefined, "", " ".repeat(40), "a".repeat(31)]) {
    if (value === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = value;
    assert.throws(() => getSessionSecret(), SessionSecretError);
    await assert.rejects(createSessionToken(user), SessionSecretError);
  }
});

test("an existing session counts as signed out once the secret is gone or changed", async () => {
  process.env.ADMIN_SESSION_SECRET = secret;
  const token = await createSessionToken(user);
  delete process.env.ADMIN_SESSION_SECRET;
  assert.equal(await verifySessionToken(token), null);
  process.env.ADMIN_SESSION_SECRET = "b".repeat(32);
  assert.equal(await verifySessionToken(token), null);
});

test("rejects missing, malformed, expired and incomplete tokens", async () => {
  process.env.ADMIN_SESSION_SECRET = secret;
  const sign = (claims, exp) =>
    new SignJWT(claims)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(exp)
      .sign(new TextEncoder().encode(secret));
  assert.equal(await verifySessionToken(undefined), null);
  assert.equal(await verifySessionToken("not.a.token"), null);
  assert.equal(await verifySessionToken(await sign(user, Math.floor(Date.now() / 1000) - 60)), null);
  assert.equal(await verifySessionToken(await sign({ role: "admin" }, "1h")), null);
});

test("sign-in only continues to pages inside the admin area", () => {
  assert.equal(adminRedirectPath("/admin/layout-config"), "/admin/layout-config");
  for (const value of ["", null, "https://example.test/", "//example.test", "/administrator", "/admin/../x", "/admin//example.test"]) {
    assert.equal(adminRedirectPath(value), "/admin");
  }
});
