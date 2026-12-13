import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeNextPath } from "./safe-redirect";

describe("safeNextPath", () => {
  it("accepts same-site paths", () => {
    assert.equal(safeNextPath("/account"), "/account");
    assert.equal(safeNextPath("/order/abc?x=1"), "/order/abc?x=1");
  });

  it("rejects external, protocol-relative and malformed values", () => {
    assert.equal(safeNextPath("https://evil.com"), null);
    assert.equal(safeNextPath("//evil.com"), null);
    assert.equal(safeNextPath("/\\evil.com"), null);
    assert.equal(safeNextPath(undefined), null);
    assert.equal(safeNextPath(["/a", "/b"]), null);
  });
});
