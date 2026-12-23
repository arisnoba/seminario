import assert from "node:assert/strict";
import { test } from "node:test";
import { createProject, moveItem, moveWithin, parseRoles, toggleRole, uniqueSlug, validateProject } from "./project-rules.ts";

const cover = { id: "m", kind: "image", src: "/a.webp", poster: null, alt: "", focus: { x: 50, y: 50 } };
const complete = {
  ...createProject("a", 2026), artist: "Mira Venn", title: "Silence", visibility: "home", media: [cover],
};

test("a new project starts out in the Archive only", () => {
  assert.equal(createProject("a", 2026).visibility, "archive");
});

test("a new project starts out with the hair artist role", () => {
  assert.equal(createProject("a", 2026).role, "Hair Artist");
});

test("roles are added in their set order and can all be removed", () => {
  assert.equal(toggleRole("Headgear", "Hair Artist"), "Hair Artist, Headgear");
  assert.equal(toggleRole("Hair Artist, Headgear", "Wig"), "Hair Artist, Wig, Headgear");
  assert.equal(toggleRole("Wig", "Wig"), "");
});

test("roles typed before the list existed are kept until removed", () => {
  assert.deepEqual(parseRoles(" Hair Direction,, On-Set Styling "), ["Hair Direction", "On-Set Styling"]);
  assert.equal(toggleRole("Hair Direction", "Wig"), "Wig, Hair Direction");
  assert.equal(toggleRole("Wig, Hair Direction", "Hair Direction"), "Wig");
});

test("a complete project has no errors", () => {
  assert.deepEqual(validateProject(complete), {});
});

test("the Archive needs a cover, an artist, a title, and a real year", () => {
  const errors = validateProject({ ...createProject("a", 2026), year: "26" });
  assert.deepEqual(Object.keys(errors).sort(), ["artist", "media", "title", "year"]);
});

test("a hidden project can be saved half finished, but not nameless", () => {
  const hidden = { ...createProject("a", 2026), visibility: "hidden" };
  assert.deepEqual(validateProject({ ...hidden, title: "Silence" }), {});
  assert.deepEqual(Object.keys(validateProject(hidden)), ["artist"]);
});

test("a magazine or brand stands in for an unknown artist, without a title", () => {
  const known = { ...complete, artist: "", title: "", client: "Vogue Korea" };
  assert.deepEqual(validateProject(known), {});
  assert.deepEqual(Object.keys(validateProject({ ...known, client: " " })), ["artist", "title"]);
  assert.deepEqual(Object.keys(validateProject({ ...known, artist: "Mira" })), ["title"]);
  assert.equal(uniqueSlug({ ...known, year: "2026" }, "id1", []), "vogue-korea-2026");
});

test("a video without a still cannot be the cover", () => {
  assert.ok(validateProject({ ...complete, media: [{ ...cover, kind: "video" }] }).media);
  assert.deepEqual(validateProject({ ...complete, media: [{ ...cover, kind: "video", poster: "/p.jpg" }] }), {});
});

test("only Instagram addresses are accepted as the original post", () => {
  assert.deepEqual(validateProject({ ...complete, instagramUrl: "https://www.instagram.com/p/abc/" }), {});
  for (const instagramUrl of ["javascript:alert(1)", "https://instagram.com.evil.example/p/a", "instagram"]) {
    assert.ok(validateProject({ ...complete, instagramUrl }).instagramUrl, instagramUrl);
  }
});

test("moving an item leaves the original list alone", () => {
  const list = ["a", "b", "c"];
  assert.deepEqual(moveItem(list, 0, 2), ["b", "c", "a"]);
  assert.deepEqual(list, ["a", "b", "c"]);
});

test("reordering home projects does not move the ones between them", () => {
  assert.deepEqual(moveWithin(["a", "x", "b", "y", "c"], ["a", "b", "c"], 2, 0), ["c", "x", "a", "y", "b"]);
});

test("slugs are readable, unique, and never empty", () => {
  assert.equal(uniqueSlug({ artist: "Zoë", title: "Red  Thread!", client: "", year: "2026" }, "id1", []), "zoe-red-thread");
  assert.equal(uniqueSlug({ artist: "Zoë", title: "Red Thread", client: "", year: "2026" }, "id1", ["zoe-red-thread"]), "zoe-red-thread-2");
  assert.equal(uniqueSlug({ artist: "박세민", title: "다프네", client: "", year: "2026" }, "12345678-aaaa", []), "work-12345678");
});
