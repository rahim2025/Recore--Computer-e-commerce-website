import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../errors";
import { resolveSlug, slugify } from "./slug";

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    assert.equal(slugify("ASUS ROG Strix G16!"), "asus-rog-strix-g16");
  });

  it("strips accents and trims separators", () => {
    assert.equal(slugify("  Café -- Déjà vu  "), "cafe-deja-vu");
  });

  it("returns an empty string when nothing usable remains", () => {
    assert.equal(slugify("বাংলা"), "");
  });
});

describe("resolveSlug", () => {
  it("prefers the explicit slug", () => {
    assert.equal(resolveSlug("custom-slug", "Anything"), "custom-slug");
  });

  it("derives from the fallback text", () => {
    assert.equal(resolveSlug(undefined, "Gaming Laptop"), "gaming-laptop");
  });

  it("throws when no slug can be produced", () => {
    assert.throws(() => resolveSlug(undefined, "বাংলা"), AppError);
  });
});
