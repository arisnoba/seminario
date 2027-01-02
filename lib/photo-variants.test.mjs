import assert from "node:assert/strict";
import { test } from "node:test";
import { parseVariant, photoSources, variantNames } from "./photo-variants.ts";

test("a stored photo offers its smaller copies and then itself", () => {
  assert.deepEqual(photoSources({ src: "/media/a-01.jpg", width: 1440 }), {
    src: "/media/a-01.jpg",
    srcSet: "/media/a-01-640.webp 640w, /media/a-01-1280.webp 1280w, /media/a-01.jpg 1440w",
  });
});

test("widths are not overstated for a small photo, and the original wins a tie", () => {
  assert.equal(photoSources({ src: "/media/a.jpg", width: 1080 }).srcSet, "/media/a-640.webp 640w, /media/a.jpg 1080w");
  assert.equal(photoSources({ src: "/media/a.jpg", width: 500 }).srcSet, undefined);
});

test("without a known width the original is taken to be the largest size kept", () => {
  assert.match(photoSources({ src: "/media/a.jpg" }).srcSet, /\/media\/a\.jpg 2560w$/);
});

test("photos that ship with the site are served as they are", () => {
  assert.deepEqual(photoSources({ src: "/about/studio-portrait.webp", width: 1440 }), { src: "/about/studio-portrait.webp", srcSet: undefined });
});

test("only the offered sizes of a photo are read as copies", () => {
  assert.deepEqual(parseVariant("a-01-640.webp"), { original: "a-01.jpg", width: 640 });
  assert.equal(parseVariant("a-01-999.webp"), null);
  // Another spelling of a size would be stored as one more file, which deleting the photo misses.
  assert.equal(parseVariant("a-01-0640.webp"), null);
  assert.equal(parseVariant("../a-640.webp"), null);
  assert.equal(parseVariant("a-640.jpg"), null);
});

test("a photo's copies are listed for deletion; a video has none", () => {
  assert.deepEqual(variantNames("a.jpg"), ["a-640.webp", "a-1280.webp"]);
  assert.deepEqual(variantNames("a.mp4"), []);
});
