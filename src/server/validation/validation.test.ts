import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { categoryInputSchema } from "./category";
import { productInputSchema, productListQuerySchema } from "./product";

const validProduct = {
  name: "ASUS VivoBook 15",
  slug: "",
  sku: "ASUS-VB15",
  description: "",
  price: "68000",
  salePrice: "",
  stock: "10",
  categoryId: "cat_1",
  brandId: "brand_1",
  isActive: true,
  images: [],
  specs: { RAM: "16GB" },
};

describe("productInputSchema", () => {
  it("coerces form strings and treats blank optionals as undefined", () => {
    const result = productInputSchema.parse(validProduct);
    assert.equal(result.price, 68000);
    assert.equal(result.stock, 10);
    assert.equal(result.slug, undefined);
    assert.equal(result.salePrice, undefined);
    assert.equal(result.description, undefined);
  });

  it("requires the sale price to be lower than the price", () => {
    const result = productInputSchema.safeParse({ ...validProduct, salePrice: "70000" });
    assert.equal(result.success, false);
    assert.deepEqual(result.error?.issues.map((i) => i.path[0]), ["salePrice"]);
  });

  it("rejects negative or fractional money and stock", () => {
    assert.equal(productInputSchema.safeParse({ ...validProduct, price: "-1" }).success, false);
    assert.equal(productInputSchema.safeParse({ ...validProduct, price: "10.5" }).success, false);
    assert.equal(productInputSchema.safeParse({ ...validProduct, stock: "-3" }).success, false);
  });

  it("rejects invalid slugs and image URLs", () => {
    assert.equal(productInputSchema.safeParse({ ...validProduct, slug: "Bad Slug!" }).success, false);
    assert.equal(productInputSchema.safeParse({ ...validProduct, images: ["not a url"] }).success, false);
  });

  it("requires a category and a brand", () => {
    assert.equal(productInputSchema.safeParse({ ...validProduct, categoryId: "" }).success, false);
    assert.equal(productInputSchema.safeParse({ ...validProduct, brandId: "" }).success, false);
  });
});

describe("categoryInputSchema", () => {
  it("accepts a name only and normalizes blanks", () => {
    const result = categoryInputSchema.parse({ name: "Laptop", slug: "", parentId: "" });
    assert.deepEqual(result, { name: "Laptop", slug: undefined, parentId: undefined });
  });
});

describe("productListQuerySchema", () => {
  it("falls back to safe defaults for bad paging values", () => {
    const query = productListQuerySchema.parse({ page: "abc", pageSize: "9999" });
    assert.equal(query.page, 1);
    assert.equal(query.pageSize, 20);
  });
});
