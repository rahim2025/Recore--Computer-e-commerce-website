import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { publicIdFromUrl } from "./cloudinary";

const cloud = "dudbir5vj";

describe("publicIdFromUrl", () => {
  it("extracts the public_id without version or extension", () => {
    assert.equal(
      publicIdFromUrl(`https://res.cloudinary.com/${cloud}/image/upload/v1730000000/computer-shop/products/abc123.jpg`, cloud),
      "computer-shop/products/abc123",
    );
  });

  it("works when there is no folder", () => {
    assert.equal(publicIdFromUrl(`https://res.cloudinary.com/${cloud}/image/upload/v1/abc123.webp`, cloud), "abc123");
  });

  it("decodes encoded characters", () => {
    assert.equal(publicIdFromUrl(`https://res.cloudinary.com/${cloud}/image/upload/v1/my%20photo.png`, cloud), "my photo");
  });

  it("rejects another account's cloud", () => {
    assert.equal(publicIdFromUrl("https://res.cloudinary.com/other/image/upload/v1/abc.jpg", cloud), null);
  });

  it("rejects other hosts, non-https and transformed URLs", () => {
    assert.equal(publicIdFromUrl(`https://example.com/${cloud}/image/upload/v1/abc.jpg`, cloud), null);
    assert.equal(publicIdFromUrl(`http://res.cloudinary.com/${cloud}/image/upload/v1/abc.jpg`, cloud), null);
    assert.equal(publicIdFromUrl(`https://res.cloudinary.com/${cloud}/image/upload/w_200,c_fill/v1/abc.jpg`, cloud), null);
    assert.equal(publicIdFromUrl("not a url", cloud), null);
  });
});
