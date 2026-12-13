import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { coerceSpecs, formatSpecs, parseSpecs } from "./specs";

describe("parseSpecs", () => {
  it("parses key: value lines and keeps colons inside values", () => {
    const { specs, invalidLines } = parseSpecs('RAM: 16GB\r\nDisplay: 15.6" FHD\n\nTime: 10:30');
    assert.deepEqual(specs, { RAM: "16GB", Display: '15.6" FHD', Time: "10:30" });
    assert.deepEqual(invalidLines, []);
  });

  it("reports lines that are not key: value", () => {
    const { specs, invalidLines } = parseSpecs("RAM: 16GB\nno colon here\n: missing key\nempty:");
    assert.deepEqual(specs, { RAM: "16GB" });
    assert.deepEqual(invalidLines, ["no colon here", ": missing key", "empty:"]);
  });

  it("round-trips through formatSpecs", () => {
    const specs = { CPU: "Ryzen 5", RAM: "16GB" };
    assert.deepEqual(parseSpecs(formatSpecs(specs)).specs, specs);
  });
});

describe("coerceSpecs", () => {
  it("keeps strings and numbers, drops everything else", () => {
    assert.deepEqual(coerceSpecs({ a: "x", b: 2, c: { nested: true }, d: null }), { a: "x", b: "2" });
  });

  it("returns an empty object for non-objects", () => {
    assert.deepEqual(coerceSpecs(null), {});
    assert.deepEqual(coerceSpecs(["a"]), {});
    assert.deepEqual(coerceSpecs("text"), {});
  });
});
