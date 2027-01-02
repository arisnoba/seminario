import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { readVariant } from "./photo-variant.ts";

const jpeg = (width, height) => sharp({ create: { width, height, channels: 3, background: "#888" } }).jpeg().toBuffer();

function storeWith(files) {
  const kept = new Map(Object.entries(files));
  return { kept, read: async (name) => kept.get(name) ?? null, write: async (name, body) => void kept.set(name, body) };
}

const variant = { original: "a.jpg", width: 640 };

test("a missing copy is made from the original and kept", async () => {
  const store = storeWith({ "a.jpg": await jpeg(1440, 1800) });
  const body = await readVariant("a-640.webp", variant, store);
  const { format, width, height } = await sharp(body).metadata();
  assert.deepEqual([format, width, height], ["webp", 640, 800]);
  assert.equal(store.kept.get("a-640.webp"), body);
});

test("a kept copy is returned without reading the original", async () => {
  const kept = Buffer.from("kept");
  assert.equal(await readVariant("a-640.webp", variant, storeWith({ "a-640.webp": kept })), kept);
});

test("there is no copy of a photo that does not exist", async () => {
  assert.equal(await readVariant("a-640.webp", variant, storeWith({})), null);
});

test("a photo is not enlarged", async () => {
  const body = await readVariant("a-640.webp", variant, storeWith({ "a.jpg": await jpeg(400, 500) }));
  assert.equal((await sharp(body).metadata()).width, 400);
});

test("a copy that cannot be kept is still served", async (t) => {
  t.mock.method(console, "error", () => {});
  const store = { ...storeWith({ "a.jpg": await jpeg(800, 800) }), write: async () => { throw new Error("full"); } };
  assert.ok(await readVariant("a-640.webp", variant, store));
});
