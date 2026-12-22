import assert from "node:assert/strict";
import { test } from "node:test";
import { inkFor, luminanceUnder } from "./ink.ts";

const text = { left: 100, top: 20, right: 200, bottom: 40 };
const flat = (luminance) => ({ columns: 2, rows: 2, luminance: [luminance, luminance, luminance, luminance] });
const photo = (box, tones) => ({ box, tones });

test("text over the bare page is dark", () => {
  assert.equal(luminanceUnder(text, []), 1);
  assert.equal(inkFor(1), "dark");
});

test("text over a dark photo is light, over a bright one dark", () => {
  const box = { left: 0, top: 0, right: 400, bottom: 500 };
  assert.equal(inkFor(luminanceUnder(text, [photo(box, flat(0.02))])), "light");
  assert.equal(inkFor(luminanceUnder(text, [photo(box, flat(0.6))])), "dark");
});

test("a photo covering half the text counts for half", () => {
  const box = { left: 0, top: 30, right: 400, bottom: 500 };
  assert.ok(Math.abs(luminanceUnder(text, [photo(box, flat(0))]) - 0.5) < 1e-9);
});

test("only the part of the photo behind the text is read", () => {
  const box = { left: 100, top: 20, right: 300, bottom: 60 };
  const tones = { columns: 2, rows: 2, luminance: [0, 1, 1, 1] };
  assert.ok(luminanceUnder(text, [photo(box, tones)]) < 1e-9);
});
