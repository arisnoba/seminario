import assert from "node:assert/strict";
import { test } from "node:test";
import { frequentClients, toArchiveRow, toHomeCover, toPublicProjects } from "./public-project.ts";
import { createProject } from "./admin/project-rules.ts";

const photo = { id: "p", kind: "image", src: "/media/p.jpg", poster: null, alt: "", focus: { x: 40, y: 20 } };
const video = { id: "v", kind: "video", src: "/media/v.mp4", poster: "/media/v.jpg", alt: "Clip", focus: { x: 50, y: 50 }, width: 16, height: 9 };
const project = (id, visibility, media = [photo]) => ({
  ...createProject(id, 2026), slug: id, artist: "Mira ", title: "Silence", visibility, media,
});

test("hidden projects never leave the admin", () => {
  const list = toPublicProjects([project("a", "home"), project("b", "hidden"), project("c", "archive")]);
  assert.deepEqual(list.map(({ slug, hasPage }) => [slug, hasPage]), [["a", true], ["c", false]]);
});

test("the first item is the cover, by its poster when it is a video", () => {
  const [item] = toPublicProjects([project("a", "home", [video, photo])]);
  assert.equal(item.cover.src, "/media/v.jpg");
  assert.equal(item.coverVideo, "/media/v.mp4");
  assert.equal(toPublicProjects([project("a", "home", [photo, video])])[0].coverVideo, null);
  assert.equal(toPublicProjects([project("a", "archive", [video])])[0].coverVideo, null);
  assert.equal(item.media[0].kind, "video");
  assert.equal(item.media[0].src, "/media/v.mp4");
});

test("the home page plays the short clip, the detail page the whole video", () => {
  const [item] = toPublicProjects([project("a", "home", [{ ...video, clip: "/media/c.mp4" }])]);
  assert.equal(item.coverVideo, "/media/c.mp4");
  assert.equal(item.media[0].src, "/media/v.mp4");
  assert.ok(!("clip" in item.media[0]));
});

test("the home page gets only what its covers show", () => {
  const [item] = toPublicProjects([project("a", "home", [video, photo])]);
  assert.deepEqual(toHomeCover(item), {
    slug: "a",
    artist: "Mira",
    title: "Silence",
    year: "2026",
    cover: { src: "/media/v.jpg", alt: "Clip", position: "50% 50%" },
    coverVideo: "/media/v.mp4",
  });
});

test("the Archive gets only what its rows show", () => {
  const [item] = toPublicProjects([{ ...project("a", "home", [video, photo]), client: "Vogue Korea" }]);
  assert.deepEqual(toArchiveRow(item), {
    slug: "a",
    type: item.type,
    year: "2026",
    hasPage: true,
    cover: { src: "/media/v.jpg", alt: "Clip", position: "50% 50%" },
    heading: { title: "Silence", artist: "Mira" },
  });
});

test("photos without a description are named after the project", () => {
  const [item] = toPublicProjects([project("a", "home")]);
  assert.equal(item.cover.alt, "Mira — Silence");
  assert.equal(item.cover.position, "40% 20%");
});

test("a detail page knows the shape of its photos", () => {
  const [item] = toPublicProjects([project("a", "home", [{ ...photo, width: 1440, height: 960 }])]);
  assert.deepEqual([item.media[0].width, item.media[0].height], [1440, 960]);
});

test("a magazine leads when no artist is known, and is not repeated as the client", () => {
  const [item] = toPublicProjects([{ ...project("a", "home"), artist: "", title: "", client: "Vogue Korea" }]);
  assert.equal(item.artist, "Vogue Korea");
  assert.equal(item.client, "");
  assert.equal(item.cover.alt, "Vogue Korea — 2026");
});

test("a detail page leads with the work, and names the magazine or brand once", () => {
  const heading = (artist, title, client) =>
    Object.values(toPublicProjects([{ ...project("a", "home"), artist, title, client }])[0].heading);
  assert.deepEqual(heading("Mira", "Silence", "Vogue Korea"), ["Silence", "Vogue Korea", "Mira"]);
  assert.deepEqual(heading("Mira", "DAZED Korea", "Dazed Korea "), ["DAZED Korea", "", "Mira"]);
  assert.deepEqual(heading("Mira", "Silence", ""), ["Silence", "", "Mira"]);
  assert.deepEqual(heading("", "Silence", "Vogue Korea"), ["Silence", "Vogue Korea", ""]);
  assert.deepEqual(heading("", "", "Vogue Korea"), ["Vogue Korea", "", ""]);
});

test("an Archive line carries nothing that only a detail page would show", () => {
  const [item] = toPublicProjects([{ ...project("a", "archive", [photo, video]), credits: "Hair : A", client: "B" }]);
  assert.equal(item.credits, "");
  assert.equal(item.client, "");
  assert.deepEqual(item.heading, { title: "Silence", client: "", artist: "Mira" });
  assert.deepEqual(item.media, []);
});

test("clients are listed by how often they appear, with shared projects split", () => {
  const named = (client, artist = "Mira", title = "Silence") => ({ ...project(client || "none", "home"), client, artist, title });
  const projects = toPublicProjects([
    named("Dior"), named("Elle Korea, Dior"), named(""), named("W Korea"), named("W Korea", "", ""), named("W Korea", "", ""),
  ]);
  assert.deepEqual(frequentClients(projects), ["W Korea", "Dior", "Elle Korea"]);
  assert.deepEqual(frequentClients(projects, 1), ["W Korea"]);
});
