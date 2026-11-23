import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findDuplicateTopLevelKeys } from "./duplicateKeys";

describe("findDuplicateTopLevelKeys", () => {
  it("reports nothing for unique keys", () => {
    assert.deepEqual(findDuplicateTopLevelKeys('{"a": 1, "b": 2}'), []);
  });

  it("detects a repeated top-level key with line numbers", () => {
    const raw =
      '{\n  "Corn_grain": {"cp": 9},\n  "Oats": {"cp": 12},\n  "Corn_grain": {"cp": 10}\n}';
    assert.deepEqual(findDuplicateTopLevelKeys(raw), [
      { key: "Corn_grain", lines: [2, 4] },
    ]);
  });

  it("ignores duplicates nested below the root object", () => {
    const raw = '{"a": {"x": 1, "x": 2}, "b": 1}';
    assert.deepEqual(findDuplicateTopLevelKeys(raw), []);
  });

  it("handles escaped quotes inside keys and values", () => {
    const raw = '{"a\\"b": 1, "c": "x\\"y", "a\\"b": 2}';
    const dups = findDuplicateTopLevelKeys(raw);
    assert.equal(dups.length, 1);
    assert.equal(dups[0]?.key, 'a"b');
  });

  it("returns nothing for non-object documents", () => {
    assert.deepEqual(findDuplicateTopLevelKeys("[1, 2]"), []);
    assert.deepEqual(findDuplicateTopLevelKeys(""), []);
  });
});
