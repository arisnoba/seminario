import assert from "node:assert/strict";
import { test } from "node:test";
import { stalePaths } from "./stale-paths.ts";

const project = (id, changes = {}) => ({
  id, slug: id, visibility: "home", title: id, client: "", artist: "Artist", year: "2025", type: "photo",
  role: "", credits: "", instagramUrl: "",
  media: [{ id: `${id}-1`, kind: "image", src: `/media/${id}.jpg`, poster: null, alt: "", focus: { x: 50, y: 50 } }],
  ...changes,
});
const lists = ["/", "/archive", "/about", "/sitemap.xml"];
const a = project("a");
const b = project("b");

test("nothing is stale when visitors see no difference", () => {
  const hidden = project("h", { visibility: "hidden" });
  assert.deepEqual(stalePaths([a, b], [a, b]), []);
  assert.deepEqual(stalePaths([a, hidden], [a, { ...hidden, title: "New" }]), []);
});

test("an edit refreshes the lists and that project's page only", () => {
  assert.deepEqual(stalePaths([a, b], [a, { ...b, credits: "Hair Kim" }]), [...lists, "/work/b"]);
});

test("a project that appears or disappears refreshes its page", () => {
  assert.deepEqual(stalePaths([a], [b, a]), [...lists, "/work/b"]);
  assert.deepEqual(stalePaths([a, b], [a]), [...lists, "/work/b"]);
  assert.deepEqual(stalePaths([a, b], [a, { ...b, visibility: "hidden" }]), [...lists, "/work/b"]);
});

test("reordering refreshes the lists only", () => {
  assert.deepEqual(stalePaths([a, b], [b, a]), lists);
});
