import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addressSchema } from "./address";

const valid = {
  label: "Home",
  recipient: "Rahim Uddin",
  phone: "+8801712345678",
  address: "House 12, Road 5, Dhanmondi",
  city: "Dhaka",
  area: "dhaka",
};

describe("addressSchema", () => {
  it("normalizes the phone and reads the default checkbox", () => {
    assert.equal(addressSchema.parse(valid).phone, "01712345678");
    assert.equal(addressSchema.parse(valid).isDefault, false);
    assert.equal(addressSchema.parse({ ...valid, isDefault: "on" }).isDefault, true);
  });

  it("rejects missing labels, short addresses and unknown areas", () => {
    assert.equal(addressSchema.safeParse({ ...valid, label: "" }).success, false);
    assert.equal(addressSchema.safeParse({ ...valid, address: "short" }).success, false);
    assert.equal(addressSchema.safeParse({ ...valid, area: "moon" }).success, false);
  });
});
