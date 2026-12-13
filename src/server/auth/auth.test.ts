import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { SignJWT } from "jose";
import { hashPassword, verifyPassword } from "./password";
import { signSessionToken, verifySessionToken } from "./token";

before(() => {
  process.env.SESSION_SECRET = "test-secret-test-secret-test-secret-123";
});

describe("password", () => {
  it("verifies the right password and rejects the wrong one", async () => {
    const hash = await hashPassword("correct horse battery");
    assert.notEqual(hash, "correct horse battery");
    assert.equal(await verifyPassword("correct horse battery", hash), true);
    assert.equal(await verifyPassword("wrong", hash), false);
  });
});

describe("session token", () => {
  it("round-trips the payload", async () => {
    const token = await signSessionToken({ userId: "user_1", role: "ADMIN" });
    assert.deepEqual(await verifySessionToken(token), { userId: "user_1", role: "ADMIN" });
  });

  it("rejects a tampered token", async () => {
    const token = await signSessionToken({ userId: "user_1", role: "CUSTOMER" });
    assert.equal(await verifySessionToken(`${token.slice(0, -2)}xx`), null);
  });

  it("rejects a token signed with another secret", async () => {
    const forged = await new SignJWT({ role: "ADMIN" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user_1")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("a-different-secret-a-different-secret!!"));
    assert.equal(await verifySessionToken(forged), null);
  });

  it("rejects an expired token", async () => {
    const expired = await new SignJWT({ role: "ADMIN" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user_1")
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(new TextEncoder().encode(process.env.SESSION_SECRET));
    assert.equal(await verifySessionToken(expired), null);
  });

  it("rejects an unknown role", async () => {
    const token = await new SignJWT({ role: "SUPERUSER" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user_1")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(process.env.SESSION_SECRET));
    assert.equal(await verifySessionToken(token), null);
  });
});
