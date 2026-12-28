import assert from "node:assert/strict";
import { test } from "node:test";
import { aboutSchema, archiveSchema, homeSchema, llmsText, pageMetadata, projectDescription, projectMetadata, projectSchema, serializeSchema, SHARE_IMAGE } from "./seo.ts";
import { about } from "../data/about.ts";
import { seo } from "../data/seo.ts";

const project = {
  slug: "cortis-vogue", artist: "CORTIS", title: "Vogue Korea", year: "2026", type: "Editorial", hasPage: true,
  cover: { src: "/media/a.jpg", alt: "CORTIS — Vogue Korea" }, coverVideo: null, client: "Vogue Korea", role: "",
  credits: "", instagramUrl: "", heading: { title: "Vogue Korea", client: "", artist: "CORTIS" },
  media: [{ id: "a", kind: "image", src: "/media/a.jpg", alt: "", width: 1440, height: 1800 }],
};

test("the home page uses the static share image", () => {
  const { openGraph, twitter } = pageMetadata({ path: "/", description: seo.description });
  assert.deepEqual(openGraph.images, [SHARE_IMAGE]);
  assert.deepEqual(twitter.images, [SHARE_IMAGE]);
  assert.equal(SHARE_IMAGE.url, "/share.png");
  assert.equal(SHARE_IMAGE.width, 1200);
  assert.equal(SHARE_IMAGE.height, 630);
});

test("a project page has its own address, title, and share image", () => {
  const { alternates, title, openGraph, twitter } = projectMetadata(project);
  assert.equal(alternates.canonical, "/work/cortis-vogue");
  assert.equal(title, "CORTIS — Vogue Korea");
  assert.deepEqual(openGraph.images, [{ url: "/media/a.jpg", alt: "CORTIS — Vogue Korea", width: 1440, height: 1800 }]);
  assert.equal(twitter.card, "summary_large_image");
});

test("blank fields leave no gaps in the description", () => {
  assert.match(projectDescription(project), /^CORTIS — Vogue Korea \(Editorial, 2026\)\. From/);
  assert.match(projectDescription({ ...project, artist: "Nike", title: "", type: "", role: "Wig" }), /^Nike \(2026\)\. Wig\. From/);
});

test("structured data uses full addresses and cannot break out of its tag", () => {
  const [work] = projectSchema(project)["@graph"];
  assert.equal(work.url, `${seo.url}/work/cortis-vogue`);
  assert.deepEqual(work.image, [`${seo.url}/media/a.jpg`]);
  assert.ok(!("sameAs" in work));
  assert.ok(!serializeSchema(projectSchema({ ...project, title: "</script><script>" })).includes("<"));
});

test("only projects with a page are listed", () => {
  const list = [project, { ...project, slug: "line-only", hasPage: false }];
  assert.equal(archiveSchema(list)["@graph"][0].mainEntity.itemListElement.length, 1);
  assert.ok(llmsText(list).includes("/work/cortis-vogue"));
  assert.ok(!llmsText(list).includes("line-only"));
});

test("the About page and the home page describe the same person", () => {
  const [page, person] = aboutSchema()["@graph"];
  assert.equal(page.mainEntity["@id"], person["@id"]);
  assert.deepEqual(homeSchema()["@graph"][1], person);
  for (const { name } of about.specialties) assert.ok(llmsText([]).includes(name));
});
