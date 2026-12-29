import assert from "node:assert/strict";
import { test } from "node:test";
import { clipSize, coversWithoutClip, withClip } from "./cover-clips.ts";
import { createProject } from "./project-rules.ts";

const video = { id: "v", kind: "video", src: "/media/v.mp4", poster: "/media/v.jpg", alt: "", focus: { x: 50, y: 50 } };
const photo = { ...video, id: "p", kind: "image", src: "/media/p.jpg", poster: null };
const project = (id, visibility, media) => ({ ...createProject(id, 2026), visibility, media });

test("a clip is small, even-sided, and never larger than its video", () => {
  assert.deepEqual(clipSize(1276, 720), { width: 850, height: 480 });
  assert.deepEqual(clipSize(1080, 1920), { width: 480, height: 854 });
  assert.deepEqual(clipSize(321, 400), { width: 320, height: 400 });
});

test("only videos leading a project on the home page need a clip", () => {
  const list = [
    project("a", "home", [video]),
    project("b", "home", [{ ...video, clip: "/media/c.mp4" }]),
    project("c", "home", [photo, video]),
    project("d", "archive", [video]),
    project("e", "home", []),
  ];
  assert.deepEqual(coversWithoutClip(list).map(({ id }) => id), ["a"]);
});

test("a clip goes to its own video and leaves everything else alone", () => {
  const before = [project("a", "home", [video, photo]), project("b", "home", [photo])];
  const after = withClip(before, "/media/v.mp4", "/media/c.mp4");
  assert.deepEqual(after[0].media, [{ ...video, clip: "/media/c.mp4" }, photo]);
  assert.equal(after[1], before[1]);
  assert.ok(!("clip" in before[0].media[0]));
});
