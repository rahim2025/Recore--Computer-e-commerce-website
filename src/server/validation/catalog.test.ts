import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { storeListQuerySchema } from "./catalog";

describe("storeListQuerySchema", () => {
  it("applies defaults for an empty query", () => {
    const query = storeListQuerySchema.parse({});
    assert.deepEqual(query, { brand: [], inStock: false, sort: "newest", page: 1 });
  });

  it("accepts a single or repeated brand", () => {
    assert.deepEqual(storeListQuerySchema.parse({ brand: "asus" }).brand, ["asus"]);
    assert.deepEqual(storeListQuerySchema.parse({ brand: ["asus", "msi"] }).brand, ["asus", "msi"]);
  });

  it("falls back instead of throwing on junk values", () => {
    const query = storeListQuerySchema.parse({ page: "-4", sort: "bogus", minPrice: "abc", inStock: "yes" });
    assert.equal(query.page, 1);
    assert.equal(query.sort, "newest");
    assert.equal(query.minPrice, undefined);
    assert.equal(query.inStock, false);
  });

  it("parses valid filters", () => {
    const query = storeListQuerySchema.parse({ minPrice: "1000", maxPrice: "5000", inStock: "1", page: "3" });
    assert.equal(query.minPrice, 1000);
    assert.equal(query.maxPrice, 5000);
    assert.equal(query.inStock, true);
    assert.equal(query.page, 3);
  });
});
