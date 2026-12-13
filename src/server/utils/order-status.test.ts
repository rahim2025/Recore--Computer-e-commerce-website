import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canTransition, nextStatuses } from "./order-status";
import { shippingFee } from "./shipping";

describe("order status", () => {
  it("allows the forward path and cancellation", () => {
    assert.ok(canTransition("PENDING", "CONFIRMED"));
    assert.ok(canTransition("CONFIRMED", "SHIPPED"));
    assert.ok(canTransition("SHIPPED", "DELIVERED"));
    assert.ok(canTransition("SHIPPED", "CANCELLED"));
  });

  it("blocks skipping steps and leaving final states", () => {
    assert.equal(canTransition("PENDING", "DELIVERED"), false);
    assert.deepEqual(nextStatuses("DELIVERED"), []);
    assert.deepEqual(nextStatuses("CANCELLED"), []);
  });
});

describe("shipping", () => {
  it("charges more outside Dhaka", () => {
    assert.ok(shippingFee("outside") > shippingFee("dhaka"));
  });
});
