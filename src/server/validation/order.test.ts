import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { placeOrderSchema } from "./order";

const valid = {
  customerName: "Rahim Uddin",
  phone: "+880 1712-345678",
  address: "House 12, Road 5, Dhanmondi",
  city: "Dhaka",
  area: "dhaka",
  items: [{ productId: "p1", quantity: "2" }],
};

describe("placeOrderSchema", () => {
  it("normalizes the phone number and coerces quantities", () => {
    const parsed = placeOrderSchema.parse(valid);
    assert.equal(parsed.phone, "01712345678");
    assert.equal(parsed.items[0].quantity, 2);
    assert.equal(parsed.email, undefined);
  });

  it("rejects bad phones, empty carts and unknown areas", () => {
    assert.equal(placeOrderSchema.safeParse({ ...valid, phone: "12345" }).success, false);
    assert.equal(placeOrderSchema.safeParse({ ...valid, items: [] }).success, false);
    assert.equal(placeOrderSchema.safeParse({ ...valid, area: "mars" }).success, false);
  });

  it("limits quantity per line", () => {
    assert.equal(placeOrderSchema.safeParse({ ...valid, items: [{ productId: "p1", quantity: 11 }] }).success, false);
  });
});
