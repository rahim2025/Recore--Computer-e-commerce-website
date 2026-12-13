import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { changePasswordSchema, profileSchema, registerSchema } from "./customer";

const valid = {
  name: "Karim Ahmed",
  email: " Karim@Example.com ",
  phone: "+8801812345678",
  password: "supersecret1",
  confirmPassword: "supersecret1",
};

describe("registerSchema", () => {
  it("normalizes email and phone", () => {
    const parsed = registerSchema.parse(valid);
    assert.equal(parsed.email, "karim@example.com");
    assert.equal(parsed.phone, "01812345678");
  });

  it("requires matching, long-enough passwords", () => {
    assert.equal(registerSchema.safeParse({ ...valid, confirmPassword: "different1" }).success, false);
    assert.equal(registerSchema.safeParse({ ...valid, password: "short", confirmPassword: "short" }).success, false);
  });
});

describe("changePasswordSchema", () => {
  it("requires the new passwords to match", () => {
    const base = { currentPassword: "old", newPassword: "newpassword1", confirmPassword: "newpassword1" };
    assert.equal(changePasswordSchema.safeParse(base).success, true);
    assert.equal(changePasswordSchema.safeParse({ ...base, confirmPassword: "nope" }).success, false);
  });
});

describe("profileSchema", () => {
  const base = { name: "Karim Ahmed", phone: "01812345678" };

  it("treats blank optional fields as not provided", () => {
    const parsed = profileSchema.parse({ ...base, dateOfBirth: "", gender: "" });
    assert.equal(parsed.dateOfBirth, undefined);
    assert.equal(parsed.gender, undefined);
  });

  it("validates date of birth and gender", () => {
    assert.equal(profileSchema.parse({ ...base, dateOfBirth: "1995-04-12", gender: "MALE" }).gender, "MALE");
    assert.equal(profileSchema.safeParse({ ...base, dateOfBirth: "2999-01-01" }).success, false);
    assert.equal(profileSchema.safeParse({ ...base, dateOfBirth: "not-a-date" }).success, false);
    assert.equal(profileSchema.safeParse({ ...base, gender: "ROBOT" }).success, false);
  });
});
