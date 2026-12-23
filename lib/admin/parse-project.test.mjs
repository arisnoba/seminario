import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProject } from "./parse-project.ts";
import { createProject } from "./project-rules.ts";

const media = { id: "m", kind: "image", src: "/media/a-1.jpg", poster: null, alt: "", focus: { x: 50, y: 0 }, width: 10, height: 20 };
const project = { ...createProject("a", 2026), media: [media] };

test("a project survives the round trip", () => {
  assert.deepEqual(parseProject(JSON.parse(JSON.stringify(project))), project);
});

test("a pair is kept only when it is really on", () => {
  const pairOf = (pairNext) => parseProject({ ...project, media: [{ ...media, pairNext }] }).media[0];
  assert.deepEqual(pairOf(true), { ...media, pairNext: true });
  assert.deepEqual(pairOf(false), media);
  assert.deepEqual(pairOf("yes"), media);
});

test("unknown fields are dropped", () => {
  assert.deepEqual(parseProject({ ...project, admin: true }), project);
});

test("malformed projects are refused", () => {
  const broken = [
    null, [], "x",
    { ...project, id: "../x" },
    { ...project, slug: "a/b" },
    { ...project, title: 1 },
    { ...project, title: "x".repeat(20_001) },
    { ...project, visibility: "public" },
    { ...project, media: {} },
    { ...project, media: [{ ...media, kind: "audio" }] },
    { ...project, media: [{ ...media, focus: { x: 101, y: 0 } }] },
  ];
  for (const value of broken) assert.equal(parseProject(value), null, JSON.stringify(value)?.slice(0, 80));
});

test("files can only come from this site", () => {
  for (const src of ["https://evil.example/a.jpg", "//evil.example/a.jpg", "javascript:alert(1)", "/media/../secret", "/admin"]) {
    assert.equal(parseProject({ ...project, media: [{ ...media, src }] }), null, src);
    assert.equal(parseProject({ ...project, media: [{ ...media, poster: src }] }), null, src);
  }
  assert.ok(parseProject({ ...project, media: [{ ...media, src: "/projects/wet-look/cover.webp" }] }));
});
