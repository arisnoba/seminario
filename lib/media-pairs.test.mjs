import assert from "node:assert/strict";
import { test } from "node:test";
import { pairMedia, togglePair } from "./media-pairs.ts";

/** "a+" asks for the next item. */
const rows = (...names) =>
  pairMedia(names.map((name) => ({ id: name[0], ...(name.endsWith("+") ? { pairNext: true } : {}) })))
    .map((row) => row.map(({ id }) => id).join(""));

test("media without pairs stay one to a row", () => {
  assert.deepEqual(rows(), []);
  assert.deepEqual(rows("a", "b"), ["a", "b"]);
});

test("a marked item shares its row with the next one", () => {
  assert.deepEqual(rows("a", "b+", "c", "d"), ["a", "bc", "d"]);
  assert.deepEqual(rows("a+", "b", "c+", "d"), ["ab", "cd"]);
});

test("the second of a pair cannot start another", () => {
  assert.deepEqual(rows("a+", "b+", "c"), ["ab", "c"]);
});

test("a marked item with nothing after it stands alone", () => {
  assert.deepEqual(rows("a", "b+"), ["a", "b"]);
});

test("turning a pair on and off leaves the item as it was", () => {
  const item = { id: "a" };
  assert.deepEqual(togglePair(item), { id: "a", pairNext: true });
  assert.deepEqual(togglePair(togglePair(item)), item);
});
