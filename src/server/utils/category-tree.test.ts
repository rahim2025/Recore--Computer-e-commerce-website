import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildCategoryTree, collectCategoryIds, findCategoryPath } from "./category-tree";
import { discountPercent, effectivePrice, formatPrice } from "./money";

const rows = [
  { id: "1", name: "Laptops", slug: "laptops", parentId: null },
  { id: "2", name: "Gaming", slug: "gaming-laptops", parentId: "1" },
  { id: "3", name: "Monitors", slug: "monitors", parentId: null },
];

describe("category tree", () => {
  const tree = buildCategoryTree(
    rows,
    new Map([
      ["1", 2],
      ["2", 3],
    ]),
  );

  it("nests children and rolls product counts up", () => {
    assert.equal(tree.length, 2);
    assert.equal(tree[0].children[0].slug, "gaming-laptops");
    assert.equal(tree[0].count, 5);
    assert.equal(tree[1].count, 0);
  });

  it("finds the breadcrumb path", () => {
    assert.deepEqual(
      findCategoryPath(tree, "gaming-laptops")?.map((n) => n.name),
      ["Laptops", "Gaming"],
    );
    assert.equal(findCategoryPath(tree, "missing"), null);
  });

  it("collects descendant ids", () => {
    assert.deepEqual(collectCategoryIds(tree[0]), ["1", "2"]);
  });
});

describe("money", () => {
  it("formats with lakh grouping", () => {
    assert.equal(formatPrice(125000), "৳1,25,000");
  });

  it("uses the sale price only when it is lower", () => {
    assert.equal(effectivePrice({ price: 1000, salePrice: 800 }), 800);
    assert.equal(effectivePrice({ price: 1000, salePrice: null }), 1000);
    assert.equal(effectivePrice({ price: 1000, salePrice: 1200 }), 1000);
  });

  it("computes the discount percentage", () => {
    assert.equal(discountPercent({ price: 1000, salePrice: 750 }), 25);
    assert.equal(discountPercent({ price: 1000, salePrice: null }), 0);
  });
});
