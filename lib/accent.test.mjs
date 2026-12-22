import assert from "node:assert/strict";
import { test } from "node:test";
import { accentOf } from "./accent.ts";

const SKIN = [214, 168, 140];
const GREY = [200, 200, 202];
const pixels = (...areas) => areas.flatMap(([rgb, count]) => Array.from({ length: count }, () => [...rgb, 255]).flat());

test("a vivid garment wins over a larger area of skin and backdrop", () => {
  assert.deepEqual(accentOf(pixels([GREY, 600], [SKIN, 300], [[20, 60, 190], 100])), { background: "rgb(20 60 190)", ink: "light" });
});

test("skin is used only when nothing else has colour, and a grey photo has none", () => {
  assert.equal(accentOf(pixels([GREY, 600], [SKIN, 300])).background, "rgb(214 168 140)");
  assert.equal(accentOf(pixels([GREY, 1000])), null);
  assert.equal(accentOf(pixels([GREY, 995], [[200, 20, 30], 5])), null);
});

test("the ink suits the colour, and mid-tones are moved until text is legible", () => {
  assert.equal(accentOf(pixels([[250, 220, 40], 100])).ink, "dark");
  assert.equal(accentOf(pixels([[20, 40, 120], 100])).ink, "light");
  assert.notEqual(accentOf(pixels([[0, 133, 133], 100])).background, "rgb(0 133 133)");
});
